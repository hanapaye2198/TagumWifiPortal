import { colors } from '@/constants/tokens';
import type { TourismPlace } from '@/types/models';

export const tourismPlaces: TourismPlace[] = [
  {
    id: 'freedom-park',
    name: 'Freedom Park',
    category: 'City Landmark',
    description:
      'A familiar civic gathering space used for community events, public celebrations, and casual city-center visits.',
    location: 'Magugpo Poblacion, Tagum City',
    visitingHours: 'Best visited from 6:00 AM-9:00 PM',
    visitorInfo: [
      'Ideal as a starting point for exploring nearby civic destinations.',
      'Check local advisories before attending scheduled city programs or festival activities.',
    ],
    highlights: ['Open civic space', 'Event-ready landmark', 'Near city center services'],
    accentStart: colors.heroStart,
    accentEnd: colors.heroEnd,
  },
  {
    id: 'energy-park',
    name: 'Energy Park',
    category: 'Open Space',
    description:
      'A relaxed public destination for light recreation, walking, and everyday city downtime.',
    location: 'Tagum City, Davao del Norte',
    visitingHours: 'Open daily, 6:00 AM-8:00 PM',
    visitorInfo: [
      'Recommended for early morning or late afternoon visits.',
      'Bring water and review weather conditions before staying outdoors for extended periods.',
    ],
    highlights: ['Family-friendly stop', 'Open-air setting', 'Accessible city destination'],
    accentStart: colors.accent,
    accentEnd: colors.aquaEnd,
  },
  {
    id: 'new-city-hall',
    name: 'Tagum City Hall Grounds',
    category: 'Civic Destination',
    description:
      'An official civic space that also works as a practical visitor waypoint for public services, information, and city orientation.',
    location: 'Apokon, Tagum City',
    visitingHours: 'Office days, 8:00 AM-5:00 PM',
    visitorInfo: [
      'Best for visitors who want both city information and quick access to government offices.',
      'The production app can later connect this page to map-based routing and event overlays.',
    ],
    highlights: ['Official city hub', 'Service-oriented stop', 'Useful first destination'],
    accentStart: '#195C80',
    accentEnd: colors.tourismEnd,
  },
  {
    id: 'musikahan-corridor',
    name: 'Musikahan Cultural Corridor',
    category: 'Culture and Events',
    description:
      'A placeholder tourism concept page representing Tagum’s identity as a city of festivals, music, and public performances.',
    location: 'City event venues and festival spaces across Tagum',
    visitingHours: 'Varies by event schedule',
    visitorInfo: [
      'Check official event schedules before planning a visit.',
      'Future releases can add program listings, stage maps, and ticket or registration links when available.',
    ],
    highlights: ['Festival culture', 'Performance venues', 'Visitor event guidance'],
    accentStart: '#7E1532',
    accentEnd: '#D9475F',
  },
];
