import { getBezierLength, getTAtBezierLength, minmaxC } from "./bezier.js";
const getPointAtCubicSegmentLength = ([x1, y1, c1x, c1y, c2x, c2y, x2, y2], t) => {
  const t1 = 1 - t;
  return {
    x: t1 ** 3 * x1 + 3 * t1 ** 2 * t * c1x + 3 * t1 * t ** 2 * c2x + t ** 3 * x2,
    y: t1 ** 3 * y1 + 3 * t1 ** 2 * t * c1y + 3 * t1 * t ** 2 * c2y + t ** 3 * y2
  };
};
const getCubicLength = (x1, y1, c1x, c1y, c2x, c2y, x2, y2) => {
  return getBezierLength([x1, y1, c1x, c1y, c2x, c2y, x2, y2]);
};
const getPointAtCubicLength = (x1, y1, c1x, c1y, c2x, c2y, x2, y2, distance) => {
  const distanceIsNumber = typeof distance === "number";
  let point = { x: x1, y: y1 };
  if (distanceIsNumber) {
    const coords = [x1, y1, c1x, c1y, c2x, c2y, x2, y2];
    const currentLength = getBezierLength(coords);
    if (distance <= 0) {
    } else if (distance >= currentLength) {
      point = { x: x2, y: y2 };
    } else {
      const t = getTAtBezierLength(coords, distance);
      point = getPointAtCubicSegmentLength(coords, t);
    }
  }
  return point;
};
const getCubicBBox = (x1, y1, c1x, c1y, c2x, c2y, x2, y2) => {
  const cxMinMax = minmaxC([x1, c1x, c2x, x2]);
  const cyMinMax = minmaxC([y1, c1y, c2y, y2]);
  return [cxMinMax[0], cyMinMax[0], cxMinMax[1], cyMinMax[1]];
};
const cubicTools = {
  getCubicBBox,
  getCubicLength,
  getPointAtCubicLength,
  getPointAtCubicSegmentLength
};
export {
  cubicTools,
  getCubicBBox,
  getCubicLength,
  getPointAtCubicLength,
  getPointAtCubicSegmentLength
};
