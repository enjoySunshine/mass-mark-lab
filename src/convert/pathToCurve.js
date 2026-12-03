import { segmentToCubic } from "../process/segmentToCubic.js";
import { iterate } from "../process/iterate.js";
import { parsePathString } from "../parser/parsePathString.js";
import { normalizeSegment } from "../process/normalizeSegment.js";
import { paramsParser } from "../parser/paramsParser.js";
const pathToCurve = (pathInput) => {
  const params = { ...paramsParser };
  const path = parsePathString(pathInput);
  let prevCommand = null;
  return iterate(path, (seg, index, lastX, lastY) => {
    params.x = lastX;
    params.y = lastY;
    const normalSegment = normalizeSegment(seg, params, prevCommand);
    if (normalSegment[0] === "M") {
      params.mx = normalSegment[1];
      params.my = normalSegment[2];
    }
    let result = segmentToCubic(normalSegment, params);
    const isLongArc = result[0] === "C" && result.length > 7;
    if (isLongArc) {
      const values = result;
      const segments = [];
      for (let i = 7; i < values.length; i += 6) {
        segments.push(["C"].concat(values.slice(i, i + 6)));
      }
      path.splice(index + 1, 0, ...segments);
      result = values.slice(0, 7);
    }
    const seglen = result.length;
    params.x1 = +result[seglen - 2];
    params.y1 = +result[seglen - 1];
    if (normalSegment[0] === "C") {
      params.x2 = +result[seglen - 4];
      params.y2 = +result[seglen - 3];
    } else {
      params.x2 = null;
      params.y2 = null;
    }
    prevCommand = normalSegment[0];
    return result;
  });
};
export {
  pathToCurve
};
