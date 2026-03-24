import { isBackendConfigured, requestJson, unwrapApiPayload } from '@/lib/api-client';
import { normalizePhilippineMobileNumber } from '@/lib/mobile';
import { hasOfficialWifiAccess } from '@/lib/wifi-qr';
import type { PortalRegistration, WifiQrPayload } from '@/types/models';

function wait(delayMs: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, delayMs);
  });
}

interface PortalRegistrationInput {
  mobileNumber: string;
  scannedWifiQr: WifiQrPayload | null;
}

export async function registerPortalUserByMobileNumber({
  mobileNumber,
  scannedWifiQr,
}: PortalRegistrationInput): Promise<PortalRegistration> {
  const normalizedMobileNumber = normalizePhilippineMobileNumber(mobileNumber);

  if (!normalizedMobileNumber) {
    throw new Error('Enter a valid Philippine mobile number.');
  }

  if (!hasOfficialWifiAccess(scannedWifiQr)) {
    throw new Error('Scan the official Tagum WiFi QR code or continue from the official hotspot before setting up your account.');
  }

  if (isBackendConfigured()) {
    const payload = await requestJson<PortalRegistration | { data: PortalRegistration }>('/portal/registrations', {
      method: 'POST',
      body: {
        mobileNumber: normalizedMobileNumber,
        scannedWifiQr,
      },
    });

    return unwrapApiPayload(payload);
  }

  await wait(450);

  return {
    mobileNumber: normalizedMobileNumber,
    userId: normalizedMobileNumber,
    registeredAt: new Date().toISOString(),
  };
}
