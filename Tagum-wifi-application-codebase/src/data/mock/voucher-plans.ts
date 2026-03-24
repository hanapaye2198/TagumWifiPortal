import type { WifiVoucherPlan } from '@/types/models';

export const voucherPlans: WifiVoucherPlan[] = [
  {
    id: '1h',
    name: 'Quick Surf',
    pricePhp: 15,
    validityLabel: '1 hour access',
    durationHours: 1,
    speedLabel: 'Up to 10 Mbps shared',
    description: 'Best for messaging, social apps, and short browsing sessions.',
    featureBullets: ['1 device login', 'Voucher code issued after payment confirmation', 'Online payment only'],
  },
  {
    id: '3h',
    name: 'Extended Browse',
    pricePhp: 35,
    validityLabel: '3 hour access',
    durationHours: 3,
    speedLabel: 'Up to 15 Mbps shared',
    description: 'Good for study sessions, work blocks, and longer visits around the city.',
    featureBullets: ['1 device login', 'Portal services plus general browsing', 'Starts when the hotspot session begins'],
  },
  {
    id: '1d',
    name: 'Day Pass',
    pricePhp: 120,
    validityLabel: '24 hour access',
    durationHours: 24,
    speedLabel: 'Up to 20 Mbps shared',
    description: 'All-day access for residents, visitors, and event attendees who need longer connectivity.',
    featureBullets: ['1 voucher per paying device', 'Digital receipt via payment reference', 'Auto-expiry after the access window ends'],
  },
];
