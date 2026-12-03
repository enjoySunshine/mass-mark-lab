import { isPathArray } from "./isPathArray.js";
const isRelativeArray = (path) => {
  return isPathArray(path) && // `isPathArray` checks if it's `Array`
  path.slice(1).every(([pc]) => pc === pc.toLowerCase());
};
export {
  isRelativeArray
};
