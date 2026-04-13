
import { canUseGoogleRequest, registerGoogleRequest } from '../../lib/api-guard.js';
import { getLimits } from '../../config/limits.js';

function mapPlace(place, query) {
  const displayName = place.displayName?.text || place.name || 'Unknown';
  return {
    source: 'google_maps',
    query,
    businessName: displayName,
    city: query.split(' ')[0] || '',
    address: place.formattedAddress || '',
    websiteUrl: place.websiteUri || '',
    phone: place.nationalPhoneNumber || '',
    googleMapsUrl: place.googleMapsUri || '',
    types: place.types || [],
    rating: place.rating || null,
    userRatingCount: place.userRatingCount || 0,
    location: place.location || null
  };
}

export async function searchPlacesByText(query) {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY || '';
  if (!apiKey) return { items: [], mode: 'no_api_key' };

  const guard = canUseGoogleRequest();
  if (!guard.ok) {
    return { items: [], mode: 'blocked', reason: guard.reason, limits: guard.limits, usage: guard.usage };
  }

  const limits = getLimits();
  const body = {
    textQuery: query,
    pageSize: limits.googleTextResultsPerQuery,
    languageCode: 'ja'
  };

  const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'places.displayName,places.formattedAddress,places.websiteUri,places.nationalPhoneNumber,places.googleMapsUri,places.types,places.rating,places.userRatingCount,places.location'
    },
    body: JSON.stringify(body)
  });

  registerGoogleRequest();

  if (!res.ok) {
    const text = await res.text();
    return { items: [], mode: 'error', error: `google_maps_${res.status}: ${text.slice(0, 400)}` };
  }

  const data = await res.json();
  const items = (data.places || []).map((place) => mapPlace(place, query));
  return { items, mode: 'live' };
}
