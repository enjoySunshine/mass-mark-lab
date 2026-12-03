import { pathToCurve } from "../convert/pathToCurve.js";
import { interHelper } from "./interHelper.js";
const pathsIntersection = (pathInput1, pathInput2, justCount = (
  /* istanbul ignore next */
  true
)) => {
  const path1 = pathToCurve(pathInput1);
  const path2 = pathToCurve(pathInput2);
  let x1 = 0, y1 = 0, x2 = 0, y2 = 0, x1m = 0, y1m = 0, x2m = 0, y2m = 0, bez1 = [x1, y1, x1, y1, x1m, y1m, x1m, y1m], bez2 = [x2, y2, x2, y2, x2m, y2m, x2m, y2m], countResult = 0;
  const pointsResult = [];
  const pathLen1 = path1.length;
  const pathLen2 = path2.length;
  for (let i = 0; i < pathLen1; i++) {
    const seg1 = path1[i];
    if (seg1[0] == "M") {
      x1 = seg1[1];
      y1 = seg1[2];
      x1m = x1;
      y1m = y1;
    } else {
      if (seg1[0] == "C") {
        bez1 = [x1, y1, seg1[1], seg1[2], seg1[3], seg1[4], seg1[5], seg1[6]];
        x1 = bez1[6];
        y1 = bez1[7];
      } else {
        bez1 = [x1, y1, x1, y1, x1m, y1m, x1m, y1m];
        x1 = x1m;
        y1 = y1m;
      }
      for (let j = 0; j < pathLen2; j++) {
        const seg2 = path2[j];
        if (seg2[0] == "M") {
          x2 = seg2[1];
          y2 = seg2[2];
          x2m = x2;
          y2m = y2;
        } else if (seg2[0] == "C") {
          bez2 = [x2, y2, seg2[1], seg2[2], seg2[3], seg2[4], seg2[5], seg2[6]];
          x2 = bez2[6];
          y2 = bez2[7];
        }
        const intr = interHelper(bez1, bez2, { justCount });
        if (justCount) {
          countResult += intr;
        } else {
          pointsResult.push(...intr);
        }
      }
    }
  }
  return justCount ? countResult : pointsResult;
};
export {
  pathsIntersection
};
