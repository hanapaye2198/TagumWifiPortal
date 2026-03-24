import { colors } from '@/constants/tokens';
import type { ServiceCategory } from '@/types/models';

export const serviceCategories: ServiceCategory[] = [
  {
    id: 'healthcare-info',
    title: 'Healthcare Information',
    shortTitle: 'Health',
    description: 'Clinic schedules, wellness advisories, and public health guidance.',
    overview:
      'A central reference for primary healthcare information, wellness reminders, and city-level public health communications.',
    icon: 'hospital-box-outline',
    accentColor: colors.success,
    officeId: 'city-health-office',
    instructions: [
      'Review current health advisories and clinic schedules in this module.',
      'Use the linked office contact details for appointment or referral concerns.',
      'For urgent medical needs, proceed to the nearest health facility or emergency line.',
    ],
    eligibility: [
      'Residents needing routine health information',
      'Visitors seeking official local clinic guidance',
      'Barangay focal persons coordinating public health information',
    ],
    featureBullets: ['Health notices', 'Clinic contact details', 'Public wellness reminders'],
    contactInfo: 'Handled by the City Health Office.',
  },
  {
    id: 'social-welfare',
    title: 'Social Welfare Support',
    shortTitle: 'Welfare',
    description: 'Referral steps, inclusive assistance guidance, and support pathways.',
    overview:
      'Provides a simplified digital front door for welfare-related referrals, support program orientation, and office access.',
    icon: 'hand-heart-outline',
    accentColor: colors.warning,
    officeId: 'city-social-welfare-office',
    instructions: [
      'Check the service summary and prepare any basic supporting documents listed by the office.',
      'Coordinate with the barangay desk if a local endorsement or referral is required.',
      'Contact the city welfare office for follow-up and case-specific instructions.',
    ],
    eligibility: [
      'Individuals and families seeking welfare-related information',
      'Senior citizens, PWDs, and vulnerable sectors needing referral pathways',
      'Community workers supporting client endorsements',
    ],
    featureBullets: ['Referral guidance', 'Office directory', 'Sector support information'],
    contactInfo: 'Handled by the City Social Welfare and Development Office.',
  },
  {
    id: 'education-resources',
    title: 'Education Resources',
    shortTitle: 'Education',
    description: 'School notices, literacy-oriented resources, and contact points for learning support.',
    overview:
      'Organizes education-related content so students, parents, and school personnel can quickly find official learning and school information.',
    icon: 'school-outline',
    accentColor: colors.primary,
    officeId: 'deped-tagum-city',
    instructions: [
      'Check education announcements and school support information from the home dashboard or announcements tab.',
      'Use the directory entry for the appropriate office if you need a follow-up contact.',
      'Bookmark this service if you want a quick return path from your profile screen.',
    ],
    eligibility: [
      'Students and parents using city WiFi zones',
      'Teachers and school staff needing quick office reference',
      'Visitors looking for city education information',
    ],
    featureBullets: ['Division contact', 'School updates', 'Learning resource gateway'],
    contactInfo: 'Handled by the DepEd Schools Division Office - Tagum City.',
  },
  {
    id: 'tourism-experience',
    title: 'Tourism and City Experience',
    shortTitle: 'Tourism',
    description: 'Attractions, visitor guidance, and city event highlights.',
    overview:
      'Curates official visitor-facing content for people discovering Tagum City while connected to the city portal.',
    icon: 'map-marker-star-outline',
    accentColor: colors.accent,
    officeId: 'city-tourism-office',
    instructions: [
      'Browse featured destinations and visitor notes in the tourism module.',
      'Open a place detail page for visitor tips and the map placeholder layout.',
      'Contact the tourism office for current events and visitor assistance.',
    ],
    eligibility: [
      'Visitors and tourists',
      'Residents recommending destinations to guests',
      'Students and workers exploring city points of interest',
    ],
    featureBullets: ['Attraction cards', 'Visitor tips', 'Official tourism contact'],
    contactInfo: 'Handled by the City Tourism, Arts, and Culture Office.',
  },
  {
    id: 'economic-enterprises',
    title: 'Economic Enterprises',
    shortTitle: 'Enterprise',
    description: 'Market services, city enterprise touchpoints, and local commerce information.',
    overview:
      'Provides a citizen-facing reference point for public market administration, local enterprise support, and city-managed service points.',
    icon: 'storefront-outline',
    accentColor: '#9D6A0E',
    officeId: 'economic-enterprises-office',
    instructions: [
      'Review the office overview and prepare any service-specific inquiry details.',
      'Call the listed office during service hours for updates on schedules and requirements.',
      'Use the directory tab if you need to save the office contact for later.',
    ],
    eligibility: [
      'Market vendors and local business operators',
      'Residents seeking city enterprise information',
      'Visitors asking about public market schedules and access points',
    ],
    featureBullets: ['Market office details', 'Local commerce support', 'Public terminal touchpoints'],
    contactInfo: 'Handled by the Economic Enterprises and Public Market Office.',
  },
  {
    id: 'disaster-response',
    title: 'Disaster Response and Safety',
    shortTitle: 'Emergency',
    description: 'Emergency alerts, hotlines, and practical preparedness guidance.',
    overview:
      'The most urgent part of the app, designed to surface priority safety information and direct users to hotline support quickly.',
    icon: 'shield-alert-outline',
    accentColor: colors.danger,
    officeId: 'city-disaster-office',
    instructions: [
      'Check the emergency module for the latest advisory banner and hotline cards.',
      'Save emergency contacts from the directory for quick profile access.',
      'Follow official city instructions and barangay evacuation guidance during incidents.',
    ],
    eligibility: [
      'All residents, visitors, students, workers, and responders',
      'Households preparing go-bags and emergency contact lists',
      'Community volunteers and barangay responders',
    ],
    featureBullets: ['Alert feed', 'Emergency hotlines', 'Preparedness guides'],
    contactInfo: 'Handled by the City Disaster Risk Reduction and Management Office.',
  },
];
