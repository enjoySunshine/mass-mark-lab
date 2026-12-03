import { isNormalizedArray } from "./isNormalizedArray.js";
function isPolylineArray(path) {
  return isNormalizedArray(path) && path.every(([pc]) => "MLVH".includes(pc));
}
export {
  isPolylineArray
};
