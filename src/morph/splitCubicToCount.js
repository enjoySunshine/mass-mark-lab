import { splitCubicSegment } from "./splitCubicSegment.js";
function splitCubicToCount(x1, y1, x2, y2, x3, y3, x4, y4, count) {
  if (count <= 1) return [[x1, y1, x2, y2, x3, y3, x4, y4]];
  const result = [];
  let cx1 = x1;
  let cy1 = y1;
  let cx2 = x2;
  let cy2 = y2;
  let cx3 = x3;
  let cy3 = y3;
  let cx4 = x4;
  let cy4 = y4;
  let i = 0;
  while (i < count) {
    const t = 1 / (count - i);
    const [first, second] = splitCubicSegment(cx1, cy1, cx2, cy2, cx3, cy3, cx4, cy4, t);
    result.push(first);
    [cx1, cy1, cx2, cy2, cx3, cy3, cx4, cy4] = second;
    i++;
  }
  return result;
}
export {
  splitCubicToCount
};
