import { pathToCurve } from "../convert/pathToCurve.js";
const getCubicSegArea = (x1, y1, c1x, c1y, c2x, c2y, x2, y2) => {
  return 3 * ((y2 - y1) * (c1x + c2x) - (x2 - x1) * (c1y + c2y) + c1y * (x1 - c2x) - c1x * (y1 - c2y) + y2 * (c2x + x1 / 3) - x2 * (c2y + y1 / 3)) / 20;
};
const getPathArea = (path) => getCurveArea(pathToCurve(path));
const getCurveArea = (path) => {
  let x = 0;
  let y = 0;
  let len = 0;
  return path.map((seg) => {
    switch (seg[0]) {
      case "M":
        [, x, y] = seg;
        return 0;
      default:
        len = getCubicSegArea(x, y, seg[1], seg[2], seg[3], seg[4], seg[5], seg[6]);
        [x, y] = seg.slice(-2);
        return len;
    }
  }).reduce((a, b) => a + b, 0);
};
export {
  getCurveArea,
  getPathArea
};
