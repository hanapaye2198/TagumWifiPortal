import * as WebBrowser from 'expo-web-browser';

import { voucherPlans } from '@/data/mock/voucher-plans';
import {
  ApiRequestError,
  getApiRootUrl,
  isBackendConfigured,
  normalizeQueryEnvelope,
  requestJson,
} from '@/lib/api-client';
import { getCachedOrFresh } from '@/lib/cache';
import { hasOfficialWifiAccess } from '@/lib/wifi-qr';
import type {
  QueryEnvelope,
  VoucherPaymentMethod,
  VoucherPurchase,
  WifiQrPayload,
  WifiVoucherPlan,
} from '@/types/models';

const MINIMUM_VOUCHER_PRICE_PHP = 15;
const VOUCHER_PLANS_CACHE_KEY = 'voucher-plans-v2';
const USER_VOUCHER_POLL_ATTEMPTS = 12;
const USER_VOUCHER_POLL_INTERVAL_MS = 1000;

type BackendVoucherDuration = '1h' | '3h' | '1d';

interface BackendPaymentInitiateResponse {
  transaction_id: number;
  gateway_reference: string;
  amount: number;
  duration: BackendVoucherDuration;
  payment_method: VoucherPaymentMethod;
  payment_url: string;
  qr_code: string | null;
}

interface BackendAssignedVoucher {
  code: string;
  duration: BackendVoucherDuration;
  price?: number;
  status: 'unused' | 'active' | 'expired';
  assigned_at?: string | null;
  expires_at: string | null;
  payment_method?: VoucherPaymentMethod | null;
}

interface BackendUserVoucherResponse {
  voucher: BackendAssignedVoucher | null;
  instructions: string;
}

interface BackendUserVouchersResponse {
  vouchers: BackendAssignedVoucher[];
  instructions: string;
}

interface BackendRedeemVoucherResponse {
  expires_at: string | null;
  duration: BackendVoucherDuration;
}

interface PurchaseVoucherInput {
  mobileNumber: string | null;
  planId: string;
  paymentMethod: VoucherPaymentMethod;
  scannedWifiQr: WifiQrPayload | null;
  currentVoucherCode?: string | null;
}

function wait(delayMs: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, delayMs);
  });
}

function buildVoucherCode(planId: string) {
  const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `TAGUM-${planId.slice(0, 4).toUpperCase()}-${suffix}`;
}

export async function getVoucherPlans(forceRefresh = false): Promise<QueryEnvelope<WifiVoucherPlan[]>> {
  return getCachedOrFresh({
    key: VOUCHER_PLANS_CACHE_KEY,
    producer: async () => {
      if (!isBackendConfigured()) {
        return voucherPlans;
      }

      const payload = await requestJson<QueryEnvelope<WifiVoucherPlan[]> | WifiVoucherPlan[]>('/wifi/voucher-plans');
      return normalizeQueryEnvelope(payload);
    },
    forceRefresh,
  });
}

export async function getAssignedVoucherByMobileNumber(
  mobileNumber: string | null
): Promise<VoucherPurchase | null> {
  const vouchers = await getAssignedVouchersByMobileNumber(mobileNumber);
  return vouchers.find((voucher) => voucher.status === 'ready' || voucher.status === 'active') ?? vouchers[0] ?? null;
}

export async function getAssignedVouchersByMobileNumber(
  mobileNumber: string | null
): Promise<VoucherPurchase[]> {
  if (!mobileNumber || !isBackendConfigured()) {
    return [];
  }

  const payload = await fetchAssignedVouchers(mobileNumber);
  if (!payload?.vouchers?.length) {
    return [];
  }

  const planCatalog = await loadVoucherPlanCatalog();

  return payload.vouchers.map((voucher) => mapAssignedVoucherToPurchase(voucher, planCatalog));
}

export async function redeemWifiVoucherCode(code: string): Promise<{ expiresAt: string | null; duration: BackendVoucherDuration }> {
  if (!isBackendConfigured()) {
    throw new Error('Backend API is not configured. Set EXPO_PUBLIC_API_BASE_URL to enable voucher redemption.');
  }

  const payload = await requestJson<BackendRedeemVoucherResponse>('/vouchers/redeem', {
    method: 'POST',
    body: {
      code: code.trim().toUpperCase(),
    },
  });

  return {
    expiresAt: payload.expires_at,
    duration: payload.duration,
  };
}

async function loadVoucherPlanCatalog() {
  try {
    return (await getVoucherPlans(false)).data;
  } catch {
    return voucherPlans;
  }
}

async function fetchAssignedVouchers(mobileNumber: string): Promise<BackendUserVouchersResponse | null> {
  try {
    return await requestJson<BackendUserVouchersResponse>(
      `/user/vouchers?user_identifier=${encodeURIComponent(mobileNumber)}`,
      {
        headers: buildMobileApiHeaders(),
      }
    );
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) {
      return { vouchers: [], instructions: '' };
    }

    if (error instanceof ApiRequestError && error.status === 401) {
      return fetchAssignedVouchersFromPortal(mobileNumber);
    }

    throw error;
  }
}

async function fetchAssignedVouchersFromPortal(mobileNumber: string): Promise<BackendUserVouchersResponse | null> {
  const apiRootUrl = getApiRootUrl();

  if (!apiRootUrl) {
    return null;
  }

  const response = await fetch(
    `${apiRootUrl}/portal/user-vouchers?user_identifier=${encodeURIComponent(mobileNumber)}`,
    {
      headers: {
        Accept: 'application/json',
      },
    }
  );

  const rawText = await response.text();
  let parsedPayload: unknown = null;

  if (rawText) {
    try {
      parsedPayload = JSON.parse(rawText) as unknown;
    } catch {
      parsedPayload = null;
    }
  }

  if (response.status === 404) {
    return { vouchers: [], instructions: '' };
  }

  if (!response.ok) {
    throw new Error(`Voucher lookup failed with status ${response.status}.`);
  }

  return parsedPayload as BackendUserVouchersResponse;
}

export async function purchaseWifiVoucher({
  mobileNumber,
  planId,
  paymentMethod,
  scannedWifiQr,
  currentVoucherCode,
}: PurchaseVoucherInput): Promise<VoucherPurchase> {
  if (!mobileNumber) {
    throw new Error('Register a mobile number before buying a voucher plan.');
  }

  if (!hasOfficialWifiAccess(scannedWifiQr)) {
    throw new Error('Scan the official Tagum WiFi QR code or continue from the official hotspot before buying a voucher.');
  }

  const plansEnvelope = await getVoucherPlans(false);
  const plan = plansEnvelope.data.find((item) => item.id === planId);

  if (!plan) {
    throw new Error('Choose a valid WiFi voucher plan.');
  }

  if (plan.pricePhp < MINIMUM_VOUCHER_PRICE_PHP) {
    throw new Error(`Voucher plans must be at least PHP ${MINIMUM_VOUCHER_PRICE_PHP}.`);
  }

  if (isBackendConfigured()) {
    const duration = normalizeBackendDuration(plan.id);
    if (!duration) {
      throw new Error('The selected voucher plan is not supported by the backend API.');
    }

    const payment = await requestJson<BackendPaymentInitiateResponse>('/payments/initiate', {
      method: 'POST',
      body: {
        duration,
        payment_method: paymentMethod,
        user_identifier: mobileNumber,
      },
    });

    const browserResult = await WebBrowser.openBrowserAsync(payment.payment_url);
    if (browserResult.type === 'cancel') {
      throw new Error('Checkout was canceled before payment confirmation.');
    }

    const assignedVoucher = await waitForAssignedVoucher({
      mobileNumber,
      paymentMethod,
      currentVoucherCode,
      fallbackPlan: plan,
    });

    if (!assignedVoucher) {
      throw new Error('Payment started. Complete checkout, then pull to refresh to fetch your voucher code.');
    }

    return assignedVoucher;
  }

  await wait(650);

  const purchasedAt = new Date();
  const expiresAt = new Date(purchasedAt.getTime() + plan.durationHours * 60 * 60 * 1000);

  return {
    id: `voucher-${purchasedAt.getTime()}`,
    planId: plan.id,
    planName: plan.name,
    voucherCode: buildVoucherCode(plan.id),
    paymentMethod,
    amountPhp: plan.pricePhp,
    purchasedAt: purchasedAt.toISOString(),
    expiresAt: expiresAt.toISOString(),
    status: 'active',
  };
}

async function waitForAssignedVoucher({
  mobileNumber,
  paymentMethod,
  currentVoucherCode,
  fallbackPlan,
}: {
  mobileNumber: string;
  paymentMethod: VoucherPaymentMethod;
  currentVoucherCode?: string | null;
  fallbackPlan: WifiVoucherPlan;
}) {
  for (let attempt = 0; attempt < USER_VOUCHER_POLL_ATTEMPTS; attempt += 1) {
    const payload = await fetchAssignedVoucher(mobileNumber);
    const voucher = payload?.voucher;

    if (voucher && (!currentVoucherCode || voucher.code !== currentVoucherCode)) {
      return mapAssignedVoucherToPurchase(voucher, fallbackPlan, paymentMethod);
    }

    if (attempt < USER_VOUCHER_POLL_ATTEMPTS - 1) {
      await wait(USER_VOUCHER_POLL_INTERVAL_MS);
    }
  }

  return null;
}

async function fetchAssignedVoucher(mobileNumber: string): Promise<BackendUserVoucherResponse | null> {
  try {
    return await requestJson<BackendUserVoucherResponse>(
      `/user/voucher?user_identifier=${encodeURIComponent(mobileNumber)}`,
      {
        headers: buildMobileApiHeaders(),
      }
    );
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) {
      return null;
    }

    if (error instanceof ApiRequestError && error.status === 401) {
      return fetchAssignedVoucherFromPortal(mobileNumber);
    }

    throw error;
  }
}

function buildMobileApiHeaders() {
  const token = process.env.EXPO_PUBLIC_MOBILE_API_TOKEN?.trim();

  if (!token) {
    return undefined;
  }

  return {
    Authorization: `Bearer ${token}`,
  };
}

async function fetchAssignedVoucherFromPortal(mobileNumber: string): Promise<BackendUserVoucherResponse | null> {
  const apiRootUrl = getApiRootUrl();

  if (!apiRootUrl) {
    throw new Error('Backend API is not configured. Set EXPO_PUBLIC_API_BASE_URL to enable voucher lookup.');
  }

  const response = await fetch(
    `${apiRootUrl}/portal/user-voucher?user_identifier=${encodeURIComponent(mobileNumber)}`,
    {
      headers: {
        Accept: 'application/json',
      },
    }
  );

  const rawText = await response.text();
  let parsedPayload: unknown = null;

  if (rawText) {
    try {
      parsedPayload = JSON.parse(rawText) as unknown;
    } catch {
      parsedPayload = null;
    }
  }

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Voucher lookup failed with status ${response.status}.`);
  }

  return parsedPayload as BackendUserVoucherResponse;
}

function normalizeBackendDuration(planId: string): BackendVoucherDuration | null {
  if (planId === '1h' || planId === '3h' || planId === '1d') {
    return planId;
  }

  return null;
}

function mapAssignedVoucherToPurchase(
  voucher: BackendAssignedVoucher,
  fallbackPlanOrCatalog?: WifiVoucherPlan | WifiVoucherPlan[] | null,
  fallbackPaymentMethod?: VoucherPaymentMethod
): VoucherPurchase {
  const planCatalog = Array.isArray(fallbackPlanOrCatalog)
    ? fallbackPlanOrCatalog
    : fallbackPlanOrCatalog
      ? [fallbackPlanOrCatalog]
      : voucherPlans;
  const plan = planCatalog.find((item) => item.id === voucher.duration) ?? voucherPlans.find((item) => item.id === voucher.duration) ?? null;
  const paymentMethod = normalizePaymentMethod(voucher.payment_method) ?? fallbackPaymentMethod ?? 'gcash';

  return {
    id: `voucher-${voucher.code}`,
    planId: voucher.duration,
    planName: plan?.name ?? voucher.duration,
    voucherCode: voucher.code,
    paymentMethod,
    amountPhp: plan?.pricePhp ?? voucher.price ?? 0,
    purchasedAt: voucher.assigned_at ?? new Date().toISOString(),
    expiresAt: voucher.expires_at,
    status: normalizeVoucherStatus(voucher.status),
  };
}

function normalizeVoucherStatus(status: BackendAssignedVoucher['status']): VoucherPurchase['status'] {
  if (status === 'active') {
    return 'active';
  }

  if (status === 'expired') {
    return 'expired';
  }

  return 'ready';
}

function normalizePaymentMethod(value: BackendAssignedVoucher['payment_method']) {
  if (value === 'gcash' || value === 'maya' || value === 'coins') {
    return value;
  }

  return null;
}
