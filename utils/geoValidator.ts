// utils/geoValidator.ts

// Local structural type for geographic points: [lng, lat]
export type GeoPoint = [number, number];

export const isValidGeoPoint = (point: GeoPoint): boolean => {
  const [lng, lat] = point;

  return (
    typeof lng === 'number' &&
    typeof lat === 'number' &&
    Number.isFinite(lng) &&
    Number.isFinite(lat) &&
    lng >= -180 &&
    lng <= 180 &&
    lat >= -90 &&
    lat <= 90
  );
};

export const calculateDistance = (point1: GeoPoint, point2: GeoPoint): number => {
  // Haversine formula implementation
  const [lng1, lat1] = point1;
  const [lng2, lat2] = point2;

  const R = 6371; // Earth radius in km
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};
