import { normalizeSegment } from "./normalizeSegment.js";
import { parsePathString } from "../parser/parsePathString.js";
import { paramsParser } from "../parser/paramsParser.js";
import { iterate } from "./iterate.js";
const normalizePath = (pathInput) => {
  const path = parsePathString(pathInput);
  const params = { ...paramsParser };
  let prevCommand = null;
  return iterate(path, (seg, _, lastX, lastY) => {
    params.x = lastX;
    params.y = lastY;
    const result = normalizeSegment(seg, params, prevCommand);
    const seglen = result.length;
    params.x1 = +result[seglen - 2];
    params.y1 = +result[seglen - 1];
    if (result[0] === "C" || result[0] === "Q") {
      params.x2 = +result[seglen - 4];
      params.y2 = +result[seglen - 3];
    } else {
      params.x2 = null;
      params.y2 = null;
    }
    prevCommand = result[0];
    return result;
  });
};
export {
  normalizePath
};
