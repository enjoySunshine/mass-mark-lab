import { parsePathString } from "../parser/parsePathString.js";
import { iterate } from "../process/iterate.js";
import { relativizeSegment } from "../process/relativizeSegment.js";
const pathToRelative = (pathInput) => {
  const path = parsePathString(pathInput);
  return iterate(path, relativizeSegment);
};
export {
  pathToRelative
};
