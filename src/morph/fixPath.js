import { parsePathString } from "../parser/parsePathString.js";
import { normalizePath } from "../process/normalizePath.js";
import { isClosedPath } from "../util/isClosedPath.js";
const fixPath = (pathInput) => {
  const pathArray = parsePathString(pathInput);
  if (isClosedPath(pathArray)) {
    const normalArray = normalizePath(pathArray);
    const length = pathArray.length;
    const segBeforeZ = length - 2;
    const [mx, my] = normalArray[0].slice(1);
    const [x, y] = normalArray[segBeforeZ].slice(-2);
    if (mx === x && my === y) {
      pathArray.splice(length - 1, 1);
    }
  }
  return pathArray;
};
export {
  fixPath
};
