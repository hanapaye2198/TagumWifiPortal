import type { WifiQrPayload, WifiSecurityType } from '@/types/models';

function splitWifiFields(payload: string) {
  const fields: string[] = [];
  let current = '';
  let escaped = false;

  for (const character of payload) {
    if (escaped) {
      current += character;
      escaped = false;
      continue;
    }

    if (character === '\\') {
      escaped = true;
      continue;
    }

    if (character === ';') {
      fields.push(current);
      current = '';
      continue;
    }

    current += character;
  }

  if (current) {
    fields.push(current);
  }

  return fields.filter(Boolean);
}

function unescapeWifiValue(value: string) {
  return value.replace(/\\([\\;,:"])/g, '$1');
}

function normalizeSecurity(value: string | undefined): WifiSecurityType {
  if (!value) {
    return 'unknown';
  }

  const normalized = value.trim().toUpperCase();

  if (normalized === 'WPA' || normalized === 'WPA2' || normalized === 'WPA/WPA2') {
    return 'WPA';
  }

  if (normalized === 'WEP') {
    return 'WEP';
  }

  if (normalized === 'NOPASS') {
    return 'nopass';
  }

  return 'unknown';
}

function isOfficialTagumSsid(ssid: string) {
  const normalized = ssid.trim().toLowerCase().replace(/\s+/g, ' ');

  return normalized === 'tagum city wifi' || normalized.startsWith('tagum city wifi ');
}

export function hasOfficialWifiAccess(payload: WifiQrPayload | null) {
  return Boolean(payload?.isTagumOfficial);
}

export function parseWifiQrPayload(rawValue: string): WifiQrPayload | null {
  const trimmed = rawValue.trim();

  if (!trimmed.startsWith('WIFI:')) {
    return null;
  }

  const payload = trimmed.slice(5);
  const fields = splitWifiFields(payload);
  const record: Record<string, string> = {};

  for (const field of fields) {
    const separatorIndex = field.indexOf(':');

    if (separatorIndex === -1) {
      continue;
    }

    const key = field.slice(0, separatorIndex);
    const value = field.slice(separatorIndex + 1);
    record[key] = unescapeWifiValue(value);
  }

  const ssid = record.S?.trim();

  if (!ssid) {
    return null;
  }

  const security = normalizeSecurity(record.T);
  const password = security === 'nopass' ? null : record.P?.trim() || null;
  const hidden = record.H === 'true' || record.H === 'TRUE';

  return {
    rawValue: trimmed,
    ssid,
    password,
    security,
    hidden,
    scannedAt: new Date().toISOString(),
    isTagumOfficial: isOfficialTagumSsid(ssid),
    accessMethod: 'qr',
  };
}

export function createSimulatedTagumWifiQrPayload(): WifiQrPayload {
  const scannedAt = new Date().toISOString();

  return {
    rawValue: 'WIFI:T:WPA;S:Tagum City WiFi;P:demo-tagum-portal;;',
    ssid: 'Tagum City WiFi',
    password: 'demo-tagum-portal',
    security: 'WPA',
    hidden: false,
    scannedAt,
    isTagumOfficial: true,
    accessMethod: 'qr',
  };
}

export function createDirectTagumWifiAccessPayload(ssid = 'Tagum City WiFi'): WifiQrPayload {
  const scannedAt = new Date().toISOString();

  return {
    rawValue: `DIRECT:${ssid}`,
    ssid,
    password: null,
    security: 'unknown',
    hidden: false,
    scannedAt,
    isTagumOfficial: isOfficialTagumSsid(ssid),
    accessMethod: 'direct',
  };
}
