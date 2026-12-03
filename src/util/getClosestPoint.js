import { getPropertiesAtPoint } from "./getPropertiesAtPoint.js";
const getClosestPoint = (pathInput, point) => {
  return getPropertiesAtPoint(pathInput, point).closest;
};
export {
  getClosestPoint
};
