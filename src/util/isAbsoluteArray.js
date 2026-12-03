import { isPathArray } from "./isPathArray.js";
const isAbsoluteArray = (path) => {
  return isPathArray(path) && // `isPathArray` also checks if it's `Array`
  path.every(([x]) => x === x.toUpperCase());
};
export {
  isAbsoluteArray
};
