import { getPointAtCubicSegmentLength } from "../math/cubicTools.js";
const getIntervalCount = (coords, tolerance) => {
  const [x1, y1, c1x, c1y, c2x, c2y, x2, y2] = coords;
  const d1 = Math.hypot(x1 - 2 * c1x + c2x, y1 - 2 * c1y + c2y);
  const d2 = Math.hypot(c1x - 2 * c2x + x2, c1y - 2 * c2y + y2);
  const flatness = 0.75 * Math.max(d1, d2);
  if (flatness <= tolerance) return 1;
  return Math.ceil(Math.sqrt(flatness / tolerance));
};
const flattenPath = (path, tolerance) => {
  const polygons = [];
  let points = [];
  let current = { x: 0, y: 0 };
  for (const segment of path) {
    if (segment[0] === "M") {
      if (points.length > 1) polygons.push(points);
      current = { x: segment[1], y: segment[2] };
      points = [current];
      continue;
    }
    const coords = [
      current.x,
      current.y,
      segment[1],
      segment[2],
      segment[3],
      segment[4],
      segment[5],
      segment[6]
    ];
    const count = getIntervalCount(coords, tolerance);
    for (let i = 1; i <= count; i += 1) {
      const point = getPointAtCubicSegmentLength(coords, i / count);
      points.push(point);
    }
    current = { x: segment[5], y: segment[6] };
  }
  if (points.length > 1) polygons.push(points);
  return polygons;
};
export {
  flattenPath
};
