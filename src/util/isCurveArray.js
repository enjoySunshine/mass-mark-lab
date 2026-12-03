import { isNormalizedArray } from "./isNormalizedArray.js";
const isCurveArray = (path) => {
  return isNormalizedArray(path) && path.every(([pc]) => "MC".includes(pc));
};
export {
  isCurveArray
};
