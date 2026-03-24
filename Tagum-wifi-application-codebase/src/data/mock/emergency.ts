import type { EmergencyAlert, EmergencyGuide } from '@/types/models';

export const emergencyAlerts: EmergencyAlert[] = [
  {
    id: 'operations-standby',
    title: 'Tropical Storm Advisory',
    summary: 'Tropical storm approaching Davao del Norte. Expected landfall within 48 hours.',
    advisory: [
      'Prepare emergency kits.',
      'Secure loose objects.',
      'Monitor official channels for updates.',
    ],
    severity: 'watch',
    publishedAt: '2026-03-19T04:30:00.000Z',
    status: 'active',
    hotlineIds: ['city-disaster-office', 'police-hotline', 'fire-hotline'],
  },
  {
    id: 'heat-index-watch',
    title: 'Heat safety watch remains in effect for midday outdoor activity',
    summary:
      'Limit prolonged exposure during peak heat, especially for children, older adults, and workers in open areas.',
    advisory: [
      'Drink water regularly and use shaded waiting areas when available.',
      'Check on family members and coworkers who may be more vulnerable to heat stress.',
      'Contact the City Health Office if symptoms become persistent or severe.',
    ],
    severity: 'info',
    publishedAt: '2026-03-17T01:20:00.000Z',
    status: 'active',
    hotlineIds: ['city-health-office'],
  },
  {
    id: 'contact-readiness',
    title: 'Emergency hotline readiness reminder',
    summary:
      'Residents are advised to save response numbers from the portal before an incident happens.',
    advisory: [
      'Bookmark emergency contacts in your profile for faster access.',
      'Share hotline numbers with household members who may not have mobile data.',
      'Use the directory tab to confirm which office handles your concern.',
    ],
    severity: 'info',
    publishedAt: '2026-03-14T08:10:00.000Z',
    status: 'resolved',
    hotlineIds: ['tagum-contact-center', 'city-disaster-office'],
  },
];

export const emergencyGuides: EmergencyGuide[] = [
  {
    id: 'flood-readiness',
    title: 'Flood Readiness',
    icon: 'waves-arrow-up',
    steps: [
      'Move important documents, medicine, and chargers to a dry, easy-to-carry bag.',
      'Listen only to official city and barangay advisories before evacuating.',
      'Keep children and older adults away from rising water and unstable areas.',
    ],
  },
  {
    id: 'earthquake-response',
    title: 'Earthquake Response',
    icon: 'home-alert',
    steps: [
      'Drop, cover, and hold until shaking stops.',
      'Move to a safer open area only when it is safe to do so.',
      'Expect aftershocks and check official guidance before re-entering structures.',
    ],
  },
  {
    id: 'power-outage',
    title: 'Power Interruption Preparedness',
    icon: 'flash-alert',
    steps: [
      'Keep flashlights, batteries, and a charged power bank available.',
      'Avoid opening refrigerators unnecessarily to preserve food and medicine.',
      'Watch for city updates on restoration coordination and safety notices.',
    ],
  },
];
