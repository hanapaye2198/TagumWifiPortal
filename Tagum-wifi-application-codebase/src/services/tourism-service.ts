import { tourismPlaces } from '@/data/mock/tourism';
import { getLiveOrFallbackResource } from '@/services/live-resource-service';

let tourismSnapshot = tourismPlaces;

export async function getTourismPlaces(forceRefresh = false) {
  const result = await getLiveOrFallbackResource({
    cacheKey: 'tourism-places',
    path: '/tourism/places',
    fallback: tourismPlaces,
    forceRefresh,
  });

  tourismSnapshot = result.data;

  return result;
}

export function getTourismPlaceById(id: string) {
  return tourismSnapshot.find((item) => item.id === id) ?? tourismPlaces.find((item) => item.id === id) ?? null;
}
