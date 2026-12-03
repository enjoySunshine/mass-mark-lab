import { scanSegment } from "../parser/scanSegment.js";
import { skipSpaces } from "../parser/skipSpaces.js";
import { PathParser } from "../parser/pathParser.js";
const isValidPath = (pathString) => {
  if (typeof pathString !== "string" || !pathString.length) {
    return false;
  }
  const path = new PathParser(pathString);
  skipSpaces(path);
  while (path.index < path.max && !path.err.length) {
    scanSegment(path);
  }
  return !path.err.length && !!path.segments.length && "mM".includes(path.segments[0][0]);
};
export {
  isValidPath
};
