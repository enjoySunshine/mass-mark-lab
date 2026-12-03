import { parsePathString } from "../parser/parsePathString.js";
import { pathToAbsolute } from "../convert/pathToAbsolute.js";
const joinPath = (pathA, pathB) => {
  const first = pathToAbsolute(parsePathString(pathA));
  const second = pathToAbsolute(parsePathString(pathB));
  return [...first, ...second];
};
export {
  joinPath
};
