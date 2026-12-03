import { getCurveArea } from "./getPathArea.js";
import { pathToCurve } from "../convert/pathToCurve.js";
const getDrawDirection = (path) => {
  return getCurveArea(pathToCurve(path)) >= 0;
};
export {
  getDrawDirection
};
