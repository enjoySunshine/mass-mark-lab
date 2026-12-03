import { parsePathString } from "../parser/parsePathString.js";
import { absolutizeSegment } from "../process/absolutizeSegment.js";
import { iterate } from "../process/iterate.js";
const pathToAbsolute = (pathInput) => {
  const path = parsePathString(pathInput);
  return iterate(path, absolutizeSegment);
};
export {
  pathToAbsolute
};
