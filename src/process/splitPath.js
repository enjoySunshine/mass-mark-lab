import { parsePathString } from "../parser/parsePathString.js";
import { iterate } from "./iterate.js";
import { absolutizeSegment } from "./absolutizeSegment.js";
const splitPath = (pathInput) => {
  const composite = [];
  const parsedPath = parsePathString(pathInput);
  const segments = parsedPath;
  let path = [];
  let pi = -1;
  let x = 0;
  let y = 0;
  let mx = 0;
  let my = 0;
  iterate(segments, (seg, _index, prevX, prevY) => {
    const cmd = seg[0];
    const absCommand = cmd.toUpperCase();
    const isRelative = cmd === cmd.toLowerCase();
    const values = seg.slice(1);
    if (absCommand === "M") {
      pi += 1;
      [x, y] = values;
      x += isRelative ? prevX : 0;
      y += isRelative ? prevY : 0;
      mx = x;
      my = y;
      path = [["M", x, y]];
    } else {
      if (absCommand === "Z") {
        x = mx;
        y = my;
      } else if (absCommand === "H") {
        [, x] = seg;
        x += isRelative ? prevX : (
          /* istanbul ignore next */
          0
        );
      } else if (absCommand === "V") {
        [, y] = seg;
        y += isRelative ? prevY : (
          /* istanbul ignore next */
          0
        );
      } else {
        [x, y] = seg.slice(-2);
        x += isRelative ? prevX : 0;
        y += isRelative ? prevY : 0;
      }
      path.push(absolutizeSegment(seg, _index, prevX, prevY));
    }
    composite[pi] = path;
  });
  return composite;
};
var splitPath_default = splitPath;
export {
  splitPath_default as default,
  splitPath
};
