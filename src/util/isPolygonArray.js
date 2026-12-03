import { isNormalizedArray } from "./isNormalizedArray.js";
const isPolygonArray = (path) => {
  return isNormalizedArray(path) && path.every(([pc]) => "MLVHZ".includes(pc));
};
export {
  isPolygonArray
};
