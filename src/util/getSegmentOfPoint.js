import { getPropertiesAtPoint } from "./getPropertiesAtPoint.js";
const getSegmentOfPoint = (path, point) => {
  return getPropertiesAtPoint(path, point).segment;
};
export {
  getSegmentOfPoint
};
