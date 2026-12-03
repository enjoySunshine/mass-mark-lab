import { distanceSquareRoot } from "./distanceSquareRoot.js";
const polygonArea = (polygon) => {
  const n = polygon.length;
  let i = -1;
  let a;
  let b = polygon[n - 1];
  let area = 0;
  while (++i < n) {
    a = b;
    b = polygon[i];
    area += a[1] * b[0] - a[0] * b[1];
  }
  return area / 2;
};
const polygonLength = (polygon) => {
  return polygon.reduce((length, point, i) => {
    if (i) {
      return length + distanceSquareRoot(polygon[i - 1], point);
    }
    return 0;
  }, 0);
};
const polygonCentroid = (polygon) => {
  if (polygon.length === 0) return [0, 0];
  let sumX = 0;
  let sumY = 0;
  for (const [x, y] of polygon) {
    sumX += x;
    sumY += y;
  }
  const count = polygon.length;
  return [sumX / count, sumY / count];
};
const polygonTools = {
  polygonArea,
  polygonLength,
  polygonCentroid
};
export {
  polygonArea,
  polygonCentroid,
  polygonLength,
  polygonTools
};
