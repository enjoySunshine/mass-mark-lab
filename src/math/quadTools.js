import { getBezierLength, getTAtBezierLength, minmaxQ } from "./bezier.js";
const getPointAtQuadSegmentLength = ([x1, y1, cx, cy, x2, y2], t) => {
  const t1 = 1 - t;
  return {
    x: t1 ** 2 * x1 + 2 * t1 * t * cx + t ** 2 * x2,
    y: t1 ** 2 * y1 + 2 * t1 * t * cy + t ** 2 * y2
  };
};
const getQuadLength = (x1, y1, cx, cy, x2, y2) => {
  return getBezierLength([x1, y1, cx, cy, x2, y2]);
};
const getPointAtQuadLength = (x1, y1, cx, cy, x2, y2, distance) => {
  const distanceIsNumber = typeof distance === "number";
  let point = { x: x1, y: y1 };
  if (distanceIsNumber) {
    const coords = [x1, y1, cx, cy, x2, y2];
    const currentLength = getBezierLength(coords);
    if (distance <= 0) {
    } else if (distance >= currentLength) {
      point = { x: x2, y: y2 };
    } else {
      const t = getTAtBezierLength(coords, distance);
      point = getPointAtQuadSegmentLength(coords, t);
    }
  }
  return point;
};
const getQuadBBox = (x1, y1, cx, cy, x2, y2) => {
  const cxMinMax = minmaxQ([x1, cx, x2]);
  const cyMinMax = minmaxQ([y1, cy, y2]);
  return [cxMinMax[0], cyMinMax[0], cxMinMax[1], cyMinMax[1]];
};
const quadTools = {
  getPointAtQuadLength,
  getPointAtQuadSegmentLength,
  getQuadBBox,
  getQuadLength
};
export {
  getPointAtQuadLength,
  getPointAtQuadSegmentLength,
  getQuadBBox,
  getQuadLength,
  quadTools
};
