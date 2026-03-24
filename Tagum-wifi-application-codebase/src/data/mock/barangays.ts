import type { Barangay, BarangayNotice } from '@/types/models';

type BarangaySeed = Omit<
  Barangay,
  'localNotices' | 'contactPhone' | 'contactEmail' | 'address'
> & {
  noticeTopic: string;
};

function createNotice(id: string, title: string, summary: string, publishedAt: string): BarangayNotice {
  return {
    id,
    title,
    summary,
    publishedAt,
  };
}

function withContact(seed: BarangaySeed, contactCode: string): Barangay {
  const address = `Barangay Hall, ${seed.name}, Tagum City, Davao del Norte`;

  return {
    ...seed,
    address,
    contactPhone: `(084) 000-${contactCode}`,
    contactEmail: `${seed.id}@tagumcity.gov.ph`,
    localNotices: [
      createNotice(
        `${seed.id}-orientation`,
        'Portal orientation desk available this week',
        `${seed.name} residents may visit the barangay desk for guidance on announcements, directory access, and Smart City Services inside the portal.`,
        '2026-03-16T02:00:00.000Z'
      ),
      createNotice(
        `${seed.id}-local-topic`,
        seed.noticeTopic,
        `Barangay-level updates for ${seed.name} can later be published here through a connected CMS or city portal backend.`,
        '2026-03-12T03:30:00.000Z'
      ),
    ],
  };
}

const barangaySeeds: BarangaySeed[] = [
  {
    id: 'apokon',
    name: 'Apokon',
    population: 40500,
    areaHectares: 2630,
    summary:
      'A major civic and residential area that can anchor city-hall-related portal services, public information, and gateway access to official digital content.',
    districtLabel: 'Civic gateway',
    facilities: ['City hall access points', 'Community service desks', 'Public information spaces'],
    highlights: ['Government hub', 'High daily foot traffic', 'Key service touchpoint'],
    noticeTopic: 'Barangay bulletin board update for public service schedules',
  },
  {
    id: 'bincungan',
    name: 'Bincungan',
    population: 4113,
    areaHectares: 1485,
    summary:
      'A quieter community profile with space for localized notices, barangay service guidance, and WiFi orientation for residents and visitors.',
    districtLabel: 'Community edge',
    facilities: ['Barangay hall services', 'Community waiting area', 'Public notice support'],
    highlights: ['Local information desk', 'Resident-focused updates', 'Calm neighborhood setting'],
    noticeTopic: 'Community help-desk schedule for WiFi portal assistance',
  },
  {
    id: 'busaon',
    name: 'Busaon',
    population: 3450,
    areaHectares: 1056,
    summary:
      'An upland-facing barangay profile suited for local advisories, community support information, and barangay-level public notices.',
    districtLabel: 'Upland community',
    facilities: ['Barangay hall', 'Community coordination area', 'Notice posting board'],
    highlights: ['Local resilience focus', 'Resident outreach', 'Community announcements'],
    noticeTopic: 'Preparedness briefing schedule for local households',
  },
  {
    id: 'canocotan',
    name: 'Canocotan',
    population: 9510,
    areaHectares: 2655,
    summary:
      'A growing residential area where the portal can surface practical notices, directories, and guidance for everyday city transactions.',
    districtLabel: 'Residential growth area',
    facilities: ['Local service desk', 'Community hall', 'Health and welfare referral point'],
    highlights: ['Family-oriented community', 'Service discovery use case', 'Portal onboarding potential'],
    noticeTopic: 'Family service referral reminders posted for this week',
  },
  {
    id: 'cuambogan',
    name: 'Cuambogan',
    population: 13416,
    areaHectares: 880,
    summary:
      'A dense local community where quick access to directory information, health notices, and emergency reminders can be especially useful.',
    districtLabel: 'Urban neighborhood',
    facilities: ['Barangay help desk', 'Waiting area', 'Emergency contact board'],
    highlights: ['Dense service demand', 'Health advisories', 'Directory access'],
    noticeTopic: 'Emergency contact board refresh completed at the barangay hall',
  },
  {
    id: 'la-filipina',
    name: 'La Filipina',
    population: 23556,
    areaHectares: 550,
    summary:
      'A large population center that benefits from prominent city updates, public service navigation, and fast access to official hotlines.',
    districtLabel: 'High-population community',
    facilities: ['Service orientation desk', 'Community advisory board', 'Public waiting shed'],
    highlights: ['Large resident base', 'Frequent public advisories', 'Strong portal value'],
    noticeTopic: 'Barangay orientation sessions available for new portal users',
  },
  {
    id: 'liboganon',
    name: 'Liboganon',
    population: 3035,
    areaHectares: 612,
    summary:
      'A smaller barangay profile that fits localized civic content, resident support notices, and community-first service information.',
    districtLabel: 'Community shoreline',
    facilities: ['Barangay hall', 'Local notice board', 'Community assistance point'],
    highlights: ['Local updates', 'Barangay-centered content', 'Guided access'],
    noticeTopic: 'Community shoreline advisory board updated for residents',
  },
  {
    id: 'madaum',
    name: 'Madaum',
    population: 15454,
    areaHectares: 2665,
    summary:
      'A broad barangay with room for agriculture-linked notices, transport reminders, and service information relevant to daily mobility.',
    districtLabel: 'Agri-residential zone',
    facilities: ['Barangay service desk', 'Transport information point', 'Referral board'],
    highlights: ['Large land area', 'Daily commuter needs', 'Service guidance use case'],
    noticeTopic: 'Transport and service reminders posted for this week',
  },
  {
    id: 'magdum',
    name: 'Magdum',
    population: 13331,
    areaHectares: 2655,
    summary:
      'A growing mixed-use community suited for digital directories, city service discovery, and local advisory posting.',
    districtLabel: 'Mixed-use district',
    facilities: ['Barangay hall services', 'Local orientation desk', 'Support contact board'],
    highlights: ['Mixed urban activity', 'Service navigation', 'Public notices'],
    noticeTopic: 'Barangay support desk hours adjusted for portal orientation',
  },
  {
    id: 'magugpo-poblacion',
    name: 'Magugpo Poblacion',
    population: 2081,
    areaHectares: 980.55,
    summary:
      'A central urban touchpoint where city-center notices, visitor information, and cultural event reminders can be surfaced clearly.',
    districtLabel: 'City core',
    facilities: ['Public notice zone', 'Visitor orientation point', 'Directory access board'],
    highlights: ['Central access', 'Visitor support', 'Cultural visibility'],
    noticeTopic: 'City-center visitor notices refreshed for the weekend',
  },
  {
    id: 'magugpo-east',
    name: 'Magugpo East',
    population: 15065,
    areaHectares: 255.51,
    summary:
      'Magugpo East is one of the pilot barangays for the Tagum City-Wide WiFi Network, serving as a model for digital connectivity and smart governance.',
    districtLabel: 'Pilot barangay',
    facilities: ['Pilot onboarding desk', 'Emergency advisory board', 'Education and tourism kiosk'],
    highlights: ['Featured pilot area', 'Strong portal demonstration', 'Local civic-tech showcase'],
    isPilot: true,
    noticeTopic: 'Pilot onboarding desk now prioritizes first-time city WiFi users',
  },
  {
    id: 'magugpo-north',
    name: 'Magugpo North',
    population: 8530,
    areaHectares: 73.48,
    summary:
      'A compact urban barangay where concise public updates, office contacts, and emergency notices can be delivered efficiently.',
    districtLabel: 'Compact urban zone',
    facilities: ['Quick-help desk', 'Community notice wall', 'Hotline reference point'],
    highlights: ['Compact layout', 'Fast information access', 'Urban service density'],
    noticeTopic: 'Community bulletin refresh for service and hotline information',
  },
  {
    id: 'magugpo-south',
    name: 'Magugpo South',
    population: 10182,
    areaHectares: 134.03,
    summary:
      'An active urban area that can benefit from mobile-first service discovery, emergency visibility, and office directory shortcuts.',
    districtLabel: 'Active urban zone',
    facilities: ['Service access point', 'Directory help desk', 'Advisory notice board'],
    highlights: ['Daily mobility', 'Service shortcuts', 'Emergency visibility'],
    noticeTopic: 'Directory help desk schedule updated for working residents',
  },
  {
    id: 'magugpo-west',
    name: 'Magugpo West',
    population: 12710,
    areaHectares: 216.43,
    summary:
      'A service-heavy area suitable for welfare, market, and office-related content that residents may need often.',
    districtLabel: 'Service corridor',
    facilities: ['Public market information desk', 'Welfare referral point', 'Service orientation board'],
    highlights: ['Service-rich area', 'Frequent referrals', 'Portal convenience'],
    noticeTopic: 'Market and welfare referral reminders posted today',
  },
  {
    id: 'mankilam',
    name: 'Mankilam',
    population: 42540,
    areaHectares: 1176,
    summary:
      'One of the city’s biggest population centers and a strong fit for education, directory, and transport-related portal services.',
    districtLabel: 'Major urban district',
    facilities: ['Education contact point', 'Transport advisory desk', 'Community service help desk'],
    highlights: ['High population', 'Education relevance', 'Strong daily utility'],
    noticeTopic: 'Education and transport updates posted at the barangay desk',
  },
  {
    id: 'new-balamban',
    name: 'New Balamban',
    population: 1654,
    areaHectares: 520,
    summary:
      'A smaller community where the portal can focus on practical service referrals, emergency contacts, and barangay-level announcements.',
    districtLabel: 'Rural community',
    facilities: ['Barangay hall', 'Community announcement area', 'Referral contact board'],
    highlights: ['Localized service support', 'Community-first notices', 'Simple access flow'],
    noticeTopic: 'Referral contact board reissued for barangay residents',
  },
  {
    id: 'nueva-fuerza',
    name: 'Nueva Fuerza',
    population: 2709,
    areaHectares: 616,
    summary:
      'A community-focused barangay profile designed for local reminders, city-service orientation, and support pathways.',
    districtLabel: 'Community support zone',
    facilities: ['Resident help desk', 'Notice board', 'Emergency hotline corner'],
    highlights: ['Resident guidance', 'Simple service access', 'Community orientation'],
    noticeTopic: 'Emergency hotline corner refreshed for household use',
  },
  {
    id: 'pagsabangan',
    name: 'Pagsabangan',
    population: 5332,
    areaHectares: 1350,
    summary:
      'A barangay profile where transport, access reminders, and barangay announcements can support both residents and passing visitors.',
    districtLabel: 'Community gateway',
    facilities: ['Community hall', 'Transport reminder board', 'Local service orientation'],
    highlights: ['Gateway feel', 'Transport relevance', 'Localized notices'],
    noticeTopic: 'Local transport reminders posted for commuters and visitors',
  },
  {
    id: 'pandapan',
    name: 'Pandapan',
    population: 2471,
    areaHectares: 530,
    summary:
      'A smaller barangay that benefits from straightforward civic messaging, emergency contacts, and simple portal assistance.',
    districtLabel: 'Community neighborhood',
    facilities: ['Assistance desk', 'Bulletin wall', 'Community waiting area'],
    highlights: ['Straightforward needs', 'Local civic information', 'Accessible help'],
    noticeTopic: 'Assistance desk posted fresh civic reminders for the week',
  },
  {
    id: 'san-agustin',
    name: 'San Agustin',
    population: 1628,
    areaHectares: 522,
    summary:
      'A quiet local community that suits a lightweight barangay page with notices, contacts, and portal guidance.',
    districtLabel: 'Quiet neighborhood',
    facilities: ['Barangay hall', 'Guidance poster board', 'Community contact list'],
    highlights: ['Lightweight local info', 'Easy onboarding', 'Resident-friendly portal use'],
    noticeTopic: 'Guidance poster board updated for first-time portal users',
  },
  {
    id: 'san-isidro',
    name: 'San Isidro',
    population: 4832,
    areaHectares: 802,
    summary:
      'A barangay profile where service reminders, resident notices, and referral guidance can stay visible and easy to access.',
    districtLabel: 'Residential community',
    facilities: ['Referral board', 'Community hall', 'Service announcement area'],
    highlights: ['Resident notices', 'Referral visibility', 'Simple service support'],
    noticeTopic: 'Service announcement area refreshed for household concerns',
  },
  {
    id: 'san-miguel-camp-4',
    name: 'San Miguel (Camp 4)',
    population: 23022,
    areaHectares: 609,
    summary:
      'A large and active community where the portal can serve as a strong daily reference point for office contacts, public updates, and service discovery.',
    districtLabel: 'Large mixed community',
    facilities: ['Directory support point', 'Public notice desk', 'Service orientation board'],
    highlights: ['Large population', 'Daily utility', 'Strong service-navigation value'],
    noticeTopic: 'Public notice desk posted updated city office shortcuts',
  },
  {
    id: 'visayan-village',
    name: 'Visayan Village',
    population: 40921,
    areaHectares: 1520,
    summary:
      'A major urban area with strong potential for high-traffic portal use around announcements, transport reminders, and service modules.',
    districtLabel: 'Major urban village',
    facilities: ['Urban service desk', 'Traffic reminder board', 'Directory assistance counter'],
    highlights: ['High usage potential', 'Urban convenience', 'Strong announcement reach'],
    noticeTopic: 'Traffic and service advisories refreshed for daily commuters',
  },
];

export const barangays: Barangay[] = barangaySeeds.map((seed, index) =>
  withContact(seed, `${3000 + index}`)
);
