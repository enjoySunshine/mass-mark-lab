import { getPropertiesAtLength } from "./getPropertiesAtLength.js";
const getSegmentAtLength = (pathInput, distance) => {
  return getPropertiesAtLength(pathInput, distance).segment;
};
export {
  getSegmentAtLength
};
