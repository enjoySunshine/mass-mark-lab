import { pathToCurve } from "../convert/pathToCurve.js";
import { flattenPath } from "../process/flattenPath.js";
import {
  getPolygonCrossings,
  getPolygonWindingNumber,
  isPointOnPolygon
} from "../math/pointInPolygon.js";
import { error } from "./error.js";
const boundaryEpsilon = 1e-9;
const isPointInPath = (pathInput, point, options) => {
  const { fillRule = "nonzero", tolerance = 0.1 } = options ?? {};
  if (fillRule !== "nonzero" && fillRule !== "evenodd") {
    throw TypeError(`${error}: fillRule must be "nonzero" or "evenodd"`);
  }
  if (typeof tolerance !== "number" || !Number.isFinite(tolerance) || tolerance <= 0) {
    throw TypeError(`${error}: tolerance must be a positive number`);
  }
  const path = pathToCurve(pathInput);
  if (!path.length) return false;
  const polygons = flattenPath(path, tolerance);
  let crossings = 0;
  let winding = 0;
  for (const polygon of polygons) {
    if (isPointOnPolygon(polygon, point, boundaryEpsilon)) return true;
    crossings += getPolygonCrossings(polygon, point);
    winding += getPolygonWindingNumber(polygon, point);
  }
  return fillRule === "evenodd" ? crossings % 2 === 1 : winding !== 0;
};
export {
  isPointInPath
};
