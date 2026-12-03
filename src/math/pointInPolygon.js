import { distanceToSegment } from "./distanceToSegment.js";
const getPolygonCrossings = (polygon, point) => {
  const { x, y } = point;
  const count = polygon.length;
  let crossings = 0;
  for (let i = 0; i < count; i += 1) {
    const j = (i + 1) % count;
    const current = polygon[i];
    const next = polygon[j];
    if (current.y > y === next.y > y) continue;
    const at = (next.x - current.x) * (y - current.y) / (next.y - current.y) + current.x;
    if (x < at) crossings += 1;
  }
  return crossings;
};
const getPolygonWindingNumber = (polygon, point) => {
  const { x, y } = point;
  const count = polygon.length;
  let winding = 0;
  for (let i = 0; i < count; i += 1) {
    const j = (i + 1) % count;
    const current = polygon[i];
    const next = polygon[j];
    const side = (next.x - current.x) * (y - current.y) - (next.y - current.y) * (x - current.x);
    if (current.y <= y) {
      if (next.y > y && side > 0) winding += 1;
    } else if (next.y <= y && side < 0) {
      winding -= 1;
    }
  }
  return winding;
};
const isPointOnPolygon = (polygon, point, epsilon) => {
  const count = polygon.length;
  for (let i = 0; i < count; i += 1) {
    const j = (i + 1) % count;
    if (distanceToSegment(point, polygon[i], polygon[j]) <= epsilon) {
      return true;
    }
  }
  return false;
};
export {
  getPolygonCrossings,
  getPolygonWindingNumber,
  isPointOnPolygon
};
