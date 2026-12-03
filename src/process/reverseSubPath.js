import { error } from "../util/error.js";
import { splitPath } from "./splitPath.js";
import { reversePath } from "./reversePath.js";
const reverseSubPath = (pathInput, index) => {
  const subPaths = splitPath(pathInput);
  if (!Number.isInteger(index) || index < 0 || index >= subPaths.length) {
    throw TypeError(`${error}: index must be a number within the range of the sub-paths`);
  }
  const reversed = reversePath(subPaths[index]);
  return [...subPaths.slice(0, index), reversed, ...subPaths.slice(index + 1)].flat();
};
export {
  reverseSubPath
};
