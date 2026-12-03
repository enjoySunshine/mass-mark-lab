import { splitCubicToCount } from "./splitCubicToCount.js";
import { getPathSplits } from "./getPathSplits.js";
import { error } from "../util/error.js";
function splitCurvePathToCount(path, target) {
  if (path.length < 2 || target <= 1) return path;
  const splits = getPathSplits(path, target);
  let totalAdded = 0;
  const newPath = [path[0]];
  const pathLen = path.length;
  let currentX = path[0][1];
  let currentY = path[0][2];
  for (let i = 1; i < pathLen; i++) {
    const seg = path[i];
    const [endX, endY] = seg.slice(-2);
    const count = splits[i];
    if (count >= 1) {
      const subs = splitCubicToCount(
        currentX,
        currentY,
        seg[1],
        seg[2],
        seg[3],
        seg[4],
        seg[5],
        seg[6],
        count
      );
      for (const sub of subs) {
        newPath.push(["C", sub[2], sub[3], sub[4], sub[5], sub[6], sub[7]]);
        totalAdded++;
      }
    }
    currentX = endX;
    currentY = endY;
  }
  if (newPath.length !== target) {
    console.warn(`${error}: requested ${target} segments, got ${newPath.length}.`);
  }
  return newPath;
}
export {
  splitCurvePathToCount
};
