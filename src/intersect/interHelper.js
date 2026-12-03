import { getCubicBBox, getCubicLength, getPointAtCubicLength } from "../math/cubicTools.js";
import distanceEpsilon from "../util/distanceEpsilon.js";
import { roundTo } from "../math/roundTo.js";
import { boundingBoxIntersect } from "./boundingBoxIntersect.js";
const intersect = (x1, y1, x2, y2, x3, y3, x4, y4) => {
  if (Math.max(x1, x2) < Math.min(x3, x4) || Math.min(x1, x2) > Math.max(x3, x4) || Math.max(y1, y2) < Math.min(y3, y4) || Math.min(y1, y2) > Math.max(y3, y4)) {
    return;
  }
  const nx = (x1 * y2 - y1 * x2) * (x3 - x4) - (x1 - x2) * (x3 * y4 - y3 * x4), ny = (x1 * y2 - y1 * x2) * (y3 - y4) - (y1 - y2) * (x3 * y4 - y3 * x4), denominator = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  if (!denominator) {
    return;
  }
  const px = nx / denominator, py = ny / denominator, px2 = roundTo(px, 2), py2 = roundTo(py, 2);
  if (px2 < roundTo(Math.min(x1, x2), 2) || px2 > roundTo(Math.max(x1, x2), 2) || px2 < roundTo(Math.min(x3, x4), 2) || px2 > roundTo(Math.max(x3, x4), 2) || py2 < roundTo(Math.min(y1, y2), 2) || py2 > roundTo(Math.max(y1, y2), 2) || py2 < roundTo(Math.min(y3, y4), 2) || py2 > roundTo(Math.max(y3, y4), 2)) {
    return;
  }
  return { x: px, y: py };
};
const interHelper = (bez1, bez2, config) => {
  const bbox1 = getCubicBBox(...bez1);
  const bbox2 = getCubicBBox(...bez2);
  const { justCount, epsilon } = Object.assign(
    {
      justCount: true,
      epsilon: distanceEpsilon
    },
    config
  );
  if (!boundingBoxIntersect(bbox1, bbox2)) {
    return justCount ? 0 : [];
  }
  const l1 = getCubicLength(...bez1), l2 = getCubicLength(...bez2), n1 = Math.max(l1 / 5 >> 0, 1), n2 = Math.max(l2 / 5 >> 0, 1), points1 = [], points2 = [], xy = {};
  let res = justCount ? 0 : [];
  for (let i = 0; i < n1 + 1; i++) {
    const p = getPointAtCubicLength(...bez1, i / n1 * l1);
    points1.push({ x: p.x, y: p.y, t: i / n1 });
  }
  for (let i = 0; i < n2 + 1; i++) {
    const p = getPointAtCubicLength(...bez2, i / n2 * l2);
    points2.push({ x: p.x, y: p.y, t: i / n2 });
  }
  for (let i = 0; i < n1; i++) {
    for (let j = 0; j < n2; j++) {
      const maxLimit = 1 + epsilon, di = points1[i], di1 = points1[i + 1], dj = points2[j], dj1 = points2[j + 1], ci = Math.abs(di1.x - di.x) < 1e-3 ? "y" : "x", cj = Math.abs(dj1.x - dj.x) < 1e-3 ? "y" : "x", is = intersect(di.x, di.y, di1.x, di1.y, dj.x, dj.y, dj1.x, dj1.y);
      if (is) {
        if (xy[is.x.toFixed(4)] == is.y.toFixed(4)) {
          continue;
        }
        xy[is.x.toFixed(4)] = is.y.toFixed(4);
        const t1 = di.t + Math.abs((is[ci] - di[ci]) / (di1[ci] - di[ci])) * (di1.t - di.t), t2 = dj.t + Math.abs((is[cj] - dj[cj]) / (dj1[cj] - dj[cj])) * (dj1.t - dj.t);
        if (t1 >= 0 && t1 <= maxLimit && t2 >= 0 && t2 <= maxLimit) {
          if (justCount) {
            res++;
          } else {
            res.push({
              x: is.x,
              y: is.y,
              t1: Math.min(t1, 1),
              t2: Math.min(t2, 1)
            });
          }
        }
      }
    }
  }
  return res;
};
export {
  interHelper
};
