import * as Network from 'expo-network';

import type { NetworkPreviewMode, NetworkStatus, QueryEnvelope } from '@/types/models';

function buildAccessSummary(status: NetworkStatus) {
  if (status.supportState === 'supported') {
    return [
      'Online payment and voucher login can continue from the hotspot portal',
      'City announcements, official advisories, and service pages stay available after login',
      'Barangay updates, tourism, education, and directory information remain inside the portal experience',
    ];
  }

  if (status.networkType === 'wifi') {
    return [
      'You are on a WiFi connection.',
      'Hotspot or captive portal verification is not yet connected in this MVP.',
      'Use demo mode to preview the voucher-ready hotspot experience.',
    ];
  }

  return [
    'Open the Tagum City WiFi network on your device settings.',
    'Return here after joining the network to verify voucher access.',
    'Core app data remains available from cache for reference.',
  ];
}

function buildDemoStatus(mode: Exclude<NetworkPreviewMode, 'auto'>): QueryEnvelope<NetworkStatus> {
  const connected = mode === 'demo-connected';

  const status: NetworkStatus = {
    isConnected: connected,
    networkType: connected ? 'wifi' : 'none',
    supportState: connected ? 'supported' : 'unsupported',
    portalStatus: connected ? 'reachable' : 'unreachable',
    signalStrength: connected ? 'strong' : undefined,
    lastCheckedAt: new Date().toISOString(),
    detectionMode: 'demo',
    note: connected
      ? 'Simulated hotspot-ready state for the paid voucher MVP. Replace this with captive portal verification later.'
      : 'Simulated disconnected state for testing the offline and troubleshooting experience.',
    accessSummary: [],
    detectedSsid: connected ? 'Tagum City WiFi' : null,
  };

  status.accessSummary = buildAccessSummary(status);

  return {
    data: status,
    lastUpdated: status.lastCheckedAt,
    source: 'demo',
  };
}

export async function getNetworkStatus(mode: NetworkPreviewMode): Promise<QueryEnvelope<NetworkStatus>> {
  if (mode !== 'auto') {
    return buildDemoStatus(mode);
  }

  const networkState = await Network.getNetworkStateAsync();
  const isConnected = Boolean(networkState.isConnected);
  const networkType =
    networkState.type === Network.NetworkStateType.WIFI
      ? 'wifi'
      : networkState.type === Network.NetworkStateType.CELLULAR
        ? 'cellular'
        : isConnected
          ? 'unknown'
          : 'none';

  const status: NetworkStatus = {
    isConnected,
    networkType,
    supportState: networkType === 'wifi' ? 'unknown' : 'unsupported',
    portalStatus: networkType === 'wifi' ? 'unknown' : 'unreachable',
    signalStrength: networkType === 'wifi' ? 'strong' : undefined,
    lastCheckedAt: new Date().toISOString(),
    detectionMode: 'transport-only',
    note:
      networkType === 'wifi'
        ? 'WiFi transport detected. Exact SSID matching, voucher validation, and captive portal confirmation require native extensions or a backend portal check.'
        : 'Device is not currently on WiFi transport. Join Tagum City WiFi from system settings, then return to continue.',
    accessSummary: [],
    detectedSsid: null,
  };

  status.accessSummary = buildAccessSummary(status);

  return {
    data: status,
    lastUpdated: status.lastCheckedAt,
    source: 'live',
  };
}
