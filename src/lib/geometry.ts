import type { Point, PolygonType } from '@/types';

/**
 * Checks if a point is inside a polygon using the ray-casting algorithm.
 */
export function isPointInPolygon(point: Point, polygon: PolygonType): boolean {
  let isInside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].lng, yi = polygon[i].lat;
    const xj = polygon[j].lng, yj = polygon[j].lat;

    const intersect = ((yi > point.lat) !== (yj > point.lat))
      && (point.lng < (xj - xi) * (point.lat - yi) / (yj - yi) + xi);
    if (intersect) isInside = !isInside;
  }
  return isInside;
}

/**
 * Calculates the bounding box of a polygon.
 */
export function getBoundingBox(polygon: PolygonType): { sw: Point, ne: Point } {
    if (polygon.length === 0) {
        return { sw: { lat: 0, lng: 0 }, ne: { lat: 0, lng: 0 } };
    }
    const lats = polygon.map(p => p.lat);
    const lngs = polygon.map(p => p.lng);

    return {
        sw: { lat: Math.min(...lats), lng: Math.min(...lngs) },
        ne: { lat: Math.max(...lats), lng: Math.max(...lngs) },
    };
}


/**
 * Rotates a point around a center point by a given angle in degrees.
 * Accounts for the lat/lng distortion (meridians converging) to ensure 
 * the rotation is visually and mathematically "straight" in real-world meters.
 */
export function rotatePoint(point: Point, center: Point, angle: number): Point {
    const radians = (Math.PI / 180) * angle;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);
    
    // Latitude scale factor (meters per degree longitude is roughly 111111 * cos(lat))
    const cosLat = Math.cos(center.lat * Math.PI / 180);
    
    // Scale longitude to "latitude units" (meters) for accurate rotation
    const dx = (point.lng - center.lng) * cosLat;
    const dy = point.lat - center.lat;
    
    // Clockwise rotation matrix
    const rdx = (dx * cos) + (dy * sin);
    const rdy = (dy * cos) - (dx * sin);
    
    return {
        lat: center.lat + rdy,
        lng: center.lng + (rdx / cosLat)
    };
}

/**
 * Calculates the approximate area of a spherical polygon on Earth using the Shoelace formula.
 * This is an approximation and works best for smaller areas.
 * @param polygon An array of points representing the polygon's vertices in decimal degrees.
 * @returns The area in square meters.
 */
export function calculatePolygonArea(polygon: PolygonType): number {
  if (polygon.length < 3) {
    return 0;
  }

  const earthRadius = 6378137; // WGS84 major axis in meters
  let area = 0;

  for (let i = 0; i < polygon.length; i++) {
    const p1 = polygon[i];
    const p2 = polygon[(i + 1) % polygon.length];

    const lon1 = p1.lng * Math.PI / 180;
    const lat1 = p1.lat * Math.PI / 180;
    const lon2 = p2.lng * Math.PI / 180;
    const lat2 = p2.lat * Math.PI / 180;

    area += (lon2 - lon1) * (2 + Math.sin(lat1) + Math.sin(lat2));
  }

  area = area * earthRadius * earthRadius / 2;
  return Math.abs(area);
}
