import { getPropertiesAtPoint } from "./getPropertiesAtPoint.js";
import { error } from "./error.js";
import DISTANCE_EPSILON from "./distanceEpsilon.js";
const isPointInStroke = (pathInput, point, options) => {
  const { width = 0 } = options ?? {};
  if (typeof width !== "number" || !Number.isFinite(width) || width < 0) {
    throw TypeError(`${error}: width must be a number greater than or equal to 0`);
  }
  const { distance } = getPropertiesAtPoint(pathInput, point);
  if (!width) return distance < DISTANCE_EPSILON;
  return distance <= width / 2;
};
export {
  isPointInStroke
};
