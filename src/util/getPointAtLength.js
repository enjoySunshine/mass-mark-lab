import { normalizePath } from "../process/normalizePath.js";
import { buildPathLengthTable, getPointAtTable } from "./pathLengthTable.js";
const getPointAtLength = (pathInput, distance) => {
  return getPointAtNormalizedLength(normalizePath(pathInput), distance);
};
const getPointAtNormalizedLength = (path, distance) => {
  return getPointAtTable(buildPathLengthTable(path), distance);
};
export {
  getPointAtLength,
  getPointAtNormalizedLength
};
