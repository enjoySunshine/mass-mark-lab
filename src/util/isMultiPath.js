import { error } from "./error.js";
import { isPathArray } from "./isPathArray.js";
const isMultiPath = (path) => {
  if (typeof path === "string") {
    const matches = path.match(/[Mm]/g);
    return matches ? matches.length > 1 : false;
  }
  if (!Array.isArray(path)) {
    throw new TypeError(error + ": expected string or PathArray");
  }
  if (!isPathArray(path)) return false;
  let moveCount = 0;
  for (const segment of path) {
    if (segment[0].toUpperCase() === "M") {
      moveCount++;
      if (moveCount > 1) return true;
    }
  }
  return false;
};
export {
  isMultiPath
};
