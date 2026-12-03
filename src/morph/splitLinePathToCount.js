import splitLineToCount from "./splitLineToCount.js";
import { getPathSplits } from "./getPathSplits.js";
import { error } from "../util/error.js";
function splitLinePathToCount(path, target) {
  if (path.length < 2 || target <= 1) return path;
  const splits = getPathSplits(path, target);
  let totalAdded = 0;
  const newPath = [path[0]];
  const pathLen = path.length;
  let currentX = path[0][1];
  let currentY = path[0][2];
  for (let i = 1; i < pathLen; i++) {
    const seg = path[i];
    const [endX, endY] = seg.slice(1);
    const count = splits[i];
    if (count >= 1) {
      const subLines = splitLineToCount(currentX, currentY, endX, endY, count);
      for (const sub of subLines) {
        newPath.push(["L", sub[2], sub[3]]);
        totalAdded++;
      }
    }
    currentX = endX;
    currentY = endY;
  }
  if (newPath.length !== target) {
    console.warn(
      `${error}: requested ${target} segments, got ${newPath.length}. Adjusted on last segment.`
    );
  }
  return newPath;
}
export {
  splitLinePathToCount
};
