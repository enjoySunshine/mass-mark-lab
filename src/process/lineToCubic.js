import { midPoint } from "../math/midPoint.js";
const lineToCubic = (x1, y1, x2, y2) => {
  const c1 = midPoint([x1, y1], [x2, y2], 1 / 3);
  const c2 = midPoint([x1, y1], [x2, y2], 2 / 3);
  return [c1[0], c1[1], c2[0], c2[1], x2, y2];
};
export {
  lineToCubic
};
