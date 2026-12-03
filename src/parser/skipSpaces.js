import { isSpace } from "./isSpace.js";
const skipSpaces = (path) => {
  const { pathValue, max } = path;
  while (path.index < max && isSpace(pathValue.charCodeAt(path.index))) {
    path.index += 1;
  }
};
export {
  skipSpaces
};
