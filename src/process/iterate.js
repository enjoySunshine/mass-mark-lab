import { error } from "../util/error.js";
const iterate = (path, iterator) => {
  let x = 0;
  let y = 0;
  let mx = 0;
  let my = 0;
  let i = 0;
  while (i < path.length) {
    const segment = path[i];
    const pathCommand = segment[0];
    if (typeof pathCommand !== "string") {
      throw new TypeError(`${error}: invalid path segment at index ${i}`);
    }
    const commandCode = pathCommand.charCodeAt(0);
    const isRelative = commandCode >= 97;
    const absCommand = isRelative ? String.fromCharCode(commandCode - 32) : pathCommand;
    const iteratorResult = iterator(segment, i, x, y);
    if (iteratorResult === false) {
      break;
    }
    if (absCommand === "Z") {
      x = mx;
      y = my;
    } else if (absCommand === "H") {
      x = segment[1] + (isRelative ? x : 0);
    } else if (absCommand === "V") {
      y = segment[1] + (isRelative ? y : 0);
    } else {
      const segLen = segment.length;
      x = segment[segLen - 2] + (isRelative ? x : 0);
      y = segment[segLen - 1] + (isRelative ? y : 0);
      if (absCommand === "M") {
        mx = x;
        my = y;
      }
    }
    if (iteratorResult) {
      path[i] = iteratorResult;
    }
    i += 1;
  }
  return path;
};
export {
  iterate
};
