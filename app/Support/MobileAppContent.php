<?php

namespace App\Support;

class MobileAppContent
{
    /**
     * @return array<int, array<string, mixed>>
     */
    public static function announcements(): array
    {
        return [
            [
                'id' => 'wifi-rollout-23-barangays',
                'title' => 'City-Wide WiFi now available in pilot barangays',
                'summary' => 'Voucher-based hotspot access is live in Magugpo East, Magugpo West, Magugpo South, Magugpo North, and Magugpo Poblacion.',
                'body' => [
                    'The Tagum City Government has opened the City-Wide WiFi Network in selected pilot barangays.',
                    'Residents can connect to Tagum City WiFi, buy voucher plans online, and open official city services and announcements from the mobile app.',
                ],
                'category' => 'city-hall',
                'publishedAt' => '2026-03-18T08:00:00.000Z',
                'isPinned' => true,
                'priority' => 'priority',
                'officeId' => 'city-information-office',
                'barangayId' => 'magugpo-east',
                'tags' => ['wifi', 'smart-city', 'portal'],
            ],
            [
                'id' => 'heat-health-reminder',
                'title' => 'City Health Office issues midday heat safety reminder',
                'summary' => 'Public clinics advise hydration, shaded waiting areas, and schedule adjustments during peak heat hours.',
                'body' => [
                    'Residents are advised to avoid prolonged outdoor exposure from late morning to mid-afternoon, especially senior citizens and young children.',
                    'The City Health Office encourages barangay health desks to share hydration reminders and monitor clients who may require medical attention.',
                ],
                'category' => 'health',
                'publishedAt' => '2026-03-17T06:30:00.000Z',
                'priority' => 'standard',
                'officeId' => 'city-health-office',
                'tags' => ['health', 'wellness', 'advisory'],
            ],
            [
                'id' => 'tourism-spotlight',
                'title' => 'Tourism office spotlights city destinations and visitor information',
                'summary' => 'Freedom Park and other city attractions are now featured inside the tourism module for portal users.',
                'body' => [
                    'Visitors connected to the city WiFi portal can browse destination highlights, visitor tips, and official tourism contacts.',
                    'Future releases can extend this module with maps, live events, and multilingual tourism content.',
                ],
                'category' => 'tourism',
                'publishedAt' => '2026-03-13T07:45:00.000Z',
                'priority' => 'standard',
                'officeId' => 'city-tourism-office',
                'tags' => ['tourism', 'events', 'visitors'],
            ],
            [
                'id' => 'preparedness-checklist',
                'title' => 'Disaster desk reminds households to review emergency go-bags and hotline access',
                'summary' => 'Families are advised to save key hotlines, identify evacuation points, and monitor official city advisories during severe weather.',
                'body' => [
                    'Preparedness starts at household and barangay level. Residents should keep a ready list of emergency contacts, medicines, flashlights, and drinking water.',
                    'The emergency module is designed to surface active alerts, hotline access, and quick guidance cards even when content must be viewed from cache.',
                ],
                'category' => 'disaster',
                'publishedAt' => '2026-03-12T10:20:00.000Z',
                'priority' => 'urgent',
                'officeId' => 'city-disaster-office',
                'tags' => ['disaster', 'hotlines', 'preparedness'],
            ],
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public static function barangays(): array
    {
        return [
            self::barangay(
                'apokon',
                'Apokon',
                40500,
                2630,
                'A major civic and residential area that anchors city-hall-related portal services and gateway access to official content.',
                'Civic gateway',
                ['City hall access points', 'Community service desks', 'Public information spaces'],
                ['Government hub', 'High daily foot traffic', 'Key service touchpoint'],
                'Barangay bulletin board update for public service schedules',
                '3000'
            ),
            self::barangay(
                'magugpo-east',
                'Magugpo East',
                15065,
                255.51,
                'Magugpo East is one of the pilot barangays for the Tagum City-Wide WiFi Network, serving as a model for digital connectivity and smart governance.',
                'Pilot barangay',
                ['Pilot onboarding desk', 'Emergency advisory board', 'Education and tourism kiosk'],
                ['Featured pilot area', 'Strong portal demonstration', 'Local civic-tech showcase'],
                'Pilot onboarding desk now prioritizes first-time city WiFi users',
                '3001',
                true
            ),
            self::barangay(
                'mankilam',
                'Mankilam',
                42540,
                1176,
                'One of the citys biggest population centers and a strong fit for education, directory, and transport-related portal services.',
                'Major urban district',
                ['Education contact point', 'Transport advisory desk', 'Community service help desk'],
                ['High population', 'Education relevance', 'Strong daily utility'],
                'Education and transport updates posted at the barangay desk',
                '3002'
            ),
            self::barangay(
                'visayan-village',
                'Visayan Village',
                40921,
                1520,
                'A major urban area with strong potential for high-traffic portal use around announcements, transport reminders, and service modules.',
                'Major urban village',
                ['Urban service desk', 'Traffic reminder board', 'Directory assistance counter'],
                ['High usage potential', 'Urban convenience', 'Strong announcement reach'],
                'Traffic and service advisories refreshed for daily commuters',
                '3003'
            ),
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public static function offices(): array
    {
        return [
            [
                'id' => 'city-information-office',
                'name' => 'City Information and Communications Office',
                'category' => 'city-services',
                'description' => 'Publishes official announcements, schedules, public advisories, and Tagum City WiFi portal content updates.',
                'phone' => '(084) 000-2100',
                'alternatePhone' => '0917-000-2100',
                'email' => 'info@tagumcity.gov.ph',
                'location' => '2F New City Hall, J.V. Ayala Avenue, Apokon, Tagum City',
                'officeHours' => 'Mon-Fri, 8:00 AM-5:00 PM',
                'tags' => ['announcements', 'portal', 'city-hall'],
            ],
            [
                'id' => 'city-disaster-office',
                'name' => 'City Disaster Risk Reduction and Management Office',
                'category' => 'emergency',
                'description' => 'Coordinates emergency advisories, response operations, community drills, and disaster preparedness guidance.',
                'phone' => '(084) 000-2200',
                'alternatePhone' => '0917-000-2200',
                'email' => 'cdrrmo@tagumcity.gov.ph',
                'location' => 'Ground Floor, Command Center Annex, Tagum City Hall Complex',
                'officeHours' => '24/7 monitoring and response',
                'isEmergency' => true,
                'tags' => ['emergency', 'rescue', 'advisory'],
            ],
            [
                'id' => 'city-health-office',
                'name' => 'City Health Office',
                'category' => 'health',
                'description' => 'Provides health campaigns, clinic schedules, immunization information, and public wellness advisories.',
                'phone' => '(084) 000-2300',
                'alternatePhone' => '0917-000-2300',
                'email' => 'health@tagumcity.gov.ph',
                'location' => 'Tagum City Health Center, Magugpo North, Tagum City',
                'officeHours' => 'Mon-Fri, 8:00 AM-5:00 PM',
                'tags' => ['health', 'clinic', 'vaccination'],
            ],
            [
                'id' => 'city-social-welfare-office',
                'name' => 'City Social Welfare and Development Office',
                'category' => 'social-welfare',
                'description' => 'Handles social protection assistance, inclusive support, and sector-specific referral pathways.',
                'phone' => '(084) 000-2400',
                'alternatePhone' => '0917-000-2400',
                'email' => 'cswdo@tagumcity.gov.ph',
                'location' => 'CSWDO Building, Magugpo West, Tagum City',
                'officeHours' => 'Mon-Fri, 8:00 AM-5:00 PM',
                'tags' => ['welfare', 'assistance', 'inclusive-services'],
            ],
            [
                'id' => 'city-tourism-office',
                'name' => 'City Tourism, Arts, and Culture Office',
                'category' => 'tourism',
                'description' => 'Maintains tourism information, visitor guidance, and city event highlights.',
                'phone' => '(084) 000-2500',
                'alternatePhone' => '0917-000-2500',
                'email' => 'tourism@tagumcity.gov.ph',
                'location' => 'Tourism Desk, City Hall Complex, Tagum City',
                'officeHours' => 'Mon-Sat, 8:00 AM-6:00 PM',
                'tags' => ['tourism', 'events', 'visitor-info'],
            ],
            [
                'id' => 'city-engineering-office',
                'name' => 'City Engineering and Traffic Coordination Office',
                'category' => 'traffic',
                'description' => 'Issues roadwork advisories, rerouting notices, and infrastructure-related public updates.',
                'phone' => '(084) 000-2600',
                'alternatePhone' => '0917-000-2600',
                'email' => 'engineering@tagumcity.gov.ph',
                'location' => 'Engineering Services Building, Mankilam, Tagum City',
                'officeHours' => 'Mon-Fri, 8:00 AM-5:00 PM',
                'tags' => ['traffic', 'roads', 'infrastructure'],
            ],
            [
                'id' => 'deped-tagum-city',
                'name' => 'DepEd Schools Division Office - Tagum City',
                'category' => 'education',
                'description' => 'Supports school notices, literacy resources, and education coordination across the city.',
                'phone' => '(084) 216-3504',
                'alternatePhone' => '(084) 655-2752',
                'email' => 'tagum.city@deped.gov.ph',
                'location' => 'Mankilam, Tagum City',
                'officeHours' => 'Mon-Fri, 8:00 AM-5:00 PM',
                'tags' => ['education', 'schools', 'students'],
            ],
            [
                'id' => 'police-hotline',
                'name' => 'Police Assistance Desk',
                'category' => 'emergency',
                'description' => 'Emergency law-enforcement contact for urgent public safety concerns within the city.',
                'phone' => '(084) 000-2911',
                'alternatePhone' => '911',
                'location' => 'Tagum City Police Office',
                'officeHours' => '24/7 emergency line',
                'isEmergency' => true,
                'tags' => ['police', 'emergency', 'safety'],
            ],
            [
                'id' => 'fire-hotline',
                'name' => 'Fire and Rescue Hotline',
                'category' => 'emergency',
                'description' => 'Immediate reporting line for fire incidents, rescue response, and rescue standby coordination.',
                'phone' => '(084) 000-2616',
                'alternatePhone' => '160',
                'location' => 'Bureau of Fire Protection, Tagum City',
                'officeHours' => '24/7 emergency line',
                'isEmergency' => true,
                'tags' => ['fire', 'rescue', 'emergency'],
            ],
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public static function serviceCategories(): array
    {
        return [
            [
                'id' => 'healthcare-info',
                'title' => 'Healthcare Information',
                'shortTitle' => 'Health',
                'description' => 'Clinic schedules, wellness advisories, and public health guidance.',
                'overview' => 'A central reference for primary healthcare information, wellness reminders, and city-level public health communications.',
                'icon' => 'hospital-box-outline',
                'accentColor' => '#2BAB92',
                'officeId' => 'city-health-office',
                'instructions' => ['Review current health advisories.', 'Use the linked office contact details.', 'Proceed to the nearest facility for urgent needs.'],
                'eligibility' => ['Residents needing routine health information', 'Visitors seeking clinic guidance', 'Barangay focal persons coordinating health information'],
                'featureBullets' => ['Health notices', 'Clinic contact details', 'Public wellness reminders'],
                'contactInfo' => 'Handled by the City Health Office.',
            ],
            [
                'id' => 'education-resources',
                'title' => 'Education Resources',
                'shortTitle' => 'Education',
                'description' => 'School notices, literacy-oriented resources, and contact points for learning support.',
                'overview' => 'Organizes education-related content so students, parents, and school personnel can quickly find official learning and school information.',
                'icon' => 'school-outline',
                'accentColor' => '#1085A2',
                'officeId' => 'deped-tagum-city',
                'instructions' => ['Check education announcements.', 'Use the directory entry for follow-up.', 'Bookmark this service for quick return access.'],
                'eligibility' => ['Students and parents', 'Teachers and school staff', 'Visitors looking for city education information'],
                'featureBullets' => ['Division contact', 'School updates', 'Learning resource gateway'],
                'contactInfo' => 'Handled by the DepEd Schools Division Office - Tagum City.',
            ],
            [
                'id' => 'tourism-experience',
                'title' => 'Tourism and City Experience',
                'shortTitle' => 'Tourism',
                'description' => 'Attractions, visitor guidance, and city event highlights.',
                'overview' => 'Curates official visitor-facing content for people discovering Tagum City while connected to the city portal.',
                'icon' => 'map-marker-star-outline',
                'accentColor' => '#2BAB92',
                'officeId' => 'city-tourism-office',
                'instructions' => ['Browse featured destinations.', 'Open place detail pages for visitor tips.', 'Contact the tourism office for assistance.'],
                'eligibility' => ['Visitors and tourists', 'Residents recommending destinations', 'Students and workers exploring city points of interest'],
                'featureBullets' => ['Attraction cards', 'Visitor tips', 'Official tourism contact'],
                'contactInfo' => 'Handled by the City Tourism, Arts, and Culture Office.',
            ],
            [
                'id' => 'social-welfare',
                'title' => 'Social Welfare Support',
                'shortTitle' => 'Welfare',
                'description' => 'Referral steps, inclusive assistance guidance, and support pathways.',
                'overview' => 'Provides a simplified digital front door for welfare-related referrals, support program orientation, and office access.',
                'icon' => 'hand-heart-outline',
                'accentColor' => '#F59F0A',
                'officeId' => 'city-social-welfare-office',
                'instructions' => ['Check the service summary.', 'Coordinate with the barangay desk if referral is required.', 'Contact the welfare office for follow-up.'],
                'eligibility' => ['Individuals and families seeking welfare information', 'Senior citizens, PWDs, and vulnerable sectors', 'Community workers supporting client endorsements'],
                'featureBullets' => ['Referral guidance', 'Office directory', 'Sector support information'],
                'contactInfo' => 'Handled by the City Social Welfare and Development Office.',
            ],
            [
                'id' => 'disaster-response',
                'title' => 'Disaster Response and Safety',
                'shortTitle' => 'Emergency',
                'description' => 'Emergency alerts, hotlines, and practical preparedness guidance.',
                'overview' => 'The most urgent part of the app, designed to surface priority safety information and direct users to hotline support quickly.',
                'icon' => 'shield-alert-outline',
                'accentColor' => '#DC2828',
                'officeId' => 'city-disaster-office',
                'instructions' => ['Check the emergency module for the latest advisory banner.', 'Save emergency contacts from the directory.', 'Follow official city and barangay instructions during incidents.'],
                'eligibility' => ['All residents and visitors', 'Households preparing go-bags', 'Community volunteers and responders'],
                'featureBullets' => ['Alert feed', 'Emergency hotlines', 'Preparedness guides'],
                'contactInfo' => 'Handled by the City Disaster Risk Reduction and Management Office.',
            ],
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public static function emergencyAlerts(): array
    {
        return [
            [
                'id' => 'operations-standby',
                'title' => 'Tropical storm advisory',
                'summary' => 'Tropical storm conditions are being monitored in Davao del Norte. Residents should stay alert for updates.',
                'advisory' => ['Prepare emergency kits.', 'Secure loose outdoor objects.', 'Monitor official city channels for updates.'],
                'severity' => 'watch',
                'publishedAt' => '2026-03-19T04:30:00.000Z',
                'status' => 'active',
                'hotlineIds' => ['city-disaster-office', 'police-hotline', 'fire-hotline'],
            ],
            [
                'id' => 'heat-index-watch',
                'title' => 'Heat safety watch remains in effect for midday outdoor activity',
                'summary' => 'Limit prolonged exposure during peak heat, especially for children, older adults, and workers in open areas.',
                'advisory' => ['Drink water regularly.', 'Check on vulnerable family members.', 'Contact the City Health Office if symptoms become severe.'],
                'severity' => 'info',
                'publishedAt' => '2026-03-17T01:20:00.000Z',
                'status' => 'active',
                'hotlineIds' => ['city-health-office'],
            ],
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public static function emergencyGuides(): array
    {
        return [
            [
                'id' => 'flood-readiness',
                'title' => 'Flood Readiness',
                'icon' => 'waves-arrow-up',
                'steps' => [
                    'Move important documents, medicine, and chargers to a dry, easy-to-carry bag.',
                    'Listen only to official city and barangay advisories before evacuating.',
                    'Keep children and older adults away from rising water and unstable areas.',
                ],
            ],
            [
                'id' => 'earthquake-response',
                'title' => 'Earthquake Response',
                'icon' => 'home-alert',
                'steps' => [
                    'Drop, cover, and hold until shaking stops.',
                    'Move to a safer open area only when it is safe to do so.',
                    'Expect aftershocks and check official guidance before re-entering structures.',
                ],
            ],
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public static function tourismPlaces(): array
    {
        return [
            [
                'id' => 'freedom-park',
                'name' => 'Freedom Park',
                'category' => 'City Landmark',
                'description' => 'A familiar civic gathering space used for community events, public celebrations, and casual city-center visits.',
                'location' => 'Magugpo Poblacion, Tagum City',
                'visitingHours' => 'Best visited from 6:00 AM-9:00 PM',
                'visitorInfo' => ['Ideal as a starting point for exploring nearby civic destinations.', 'Check local advisories before attending scheduled city programs or festival activities.'],
                'highlights' => ['Open civic space', 'Event-ready landmark', 'Near city center services'],
                'accentStart' => '#1085A2',
                'accentEnd' => '#2BAB92',
            ],
            [
                'id' => 'energy-park',
                'name' => 'Energy Park',
                'category' => 'Open Space',
                'description' => 'A relaxed public destination for light recreation, walking, and everyday city downtime.',
                'location' => 'Tagum City, Davao del Norte',
                'visitingHours' => 'Open daily, 6:00 AM-8:00 PM',
                'visitorInfo' => ['Recommended for early morning or late afternoon visits.', 'Bring water and review weather conditions before staying outdoors for extended periods.'],
                'highlights' => ['Family-friendly stop', 'Open-air setting', 'Accessible city destination'],
                'accentStart' => '#2BAB92',
                'accentEnd' => '#2BADEE',
            ],
            [
                'id' => 'new-city-hall',
                'name' => 'Tagum City Hall Grounds',
                'category' => 'Civic Destination',
                'description' => 'An official civic space that also works as a practical visitor waypoint for public services, information, and city orientation.',
                'location' => 'Apokon, Tagum City',
                'visitingHours' => 'Office days, 8:00 AM-5:00 PM',
                'visitorInfo' => ['Best for visitors who want both city information and quick access to government offices.', 'A later release can connect this page to map-based routing and event overlays.'],
                'highlights' => ['Official city hub', 'Service-oriented stop', 'Useful first destination'],
                'accentStart' => '#195C80',
                'accentEnd' => '#2BAB92',
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private static function barangay(
        string $id,
        string $name,
        int $population,
        float $areaHectares,
        string $summary,
        string $districtLabel,
        array $facilities,
        array $highlights,
        string $noticeTopic,
        string $contactCode,
        bool $isPilot = false
    ): array {
        return [
            'id' => $id,
            'name' => $name,
            'population' => $population,
            'areaHectares' => $areaHectares,
            'summary' => $summary,
            'districtLabel' => $districtLabel,
            'facilities' => $facilities,
            'localNotices' => [
                [
                    'id' => $id.'-orientation',
                    'title' => 'Portal orientation desk available this week',
                    'summary' => $name.' residents may visit the barangay desk for guidance on announcements, directory access, and smart city services inside the portal.',
                    'publishedAt' => '2026-03-16T02:00:00.000Z',
                ],
                [
                    'id' => $id.'-local-topic',
                    'title' => $noticeTopic,
                    'summary' => 'Barangay-level updates for '.$name.' can later be published here through a connected CMS or city portal backend.',
                    'publishedAt' => '2026-03-12T03:30:00.000Z',
                ],
            ],
            'contactPhone' => '(084) 000-'.$contactCode,
            'contactEmail' => $id.'@tagumcity.gov.ph',
            'address' => 'Barangay Hall, '.$name.', Tagum City, Davao del Norte',
            'highlights' => $highlights,
            'isPilot' => $isPilot,
        ];
    }
}
