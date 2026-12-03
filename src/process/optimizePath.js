import { pathToAbsolute } from "../convert/pathToAbsolute.js";
import { shortenSegment } from "./shortenSegment.js";
import { paramsParser } from "../parser/paramsParser.js";
import { iterate } from "./iterate.js";
import { normalizeSegment } from "./normalizeSegment.js";
import { relativizeSegment } from "./relativizeSegment.js";
import { roundSegment } from "./roundSegment.js";
import { segmentStringLength } from "./segmentStringLength.js";
const optimizePath = (pathInput, roundOption) => {
  const path = pathToAbsolute(pathInput);
  const round = typeof roundOption === "number" && roundOption >= 0 ? roundOption : 2;
  const optimParams = { ...paramsParser };
  const allPathCommands = [];
  let pathCommand = "M";
  let prevCommand = "Z";
  return iterate(path, (seg, i, lastX, lastY) => {
    optimParams.x = lastX;
    optimParams.y = lastY;
    let result = seg;
    pathCommand = seg[0];
    allPathCommands[i] = pathCommand;
    if (i) {
      prevCommand = allPathCommands[i - 1];
    }
    const normalizedSegment = normalizeSegment(seg, optimParams, i ? prevCommand : null);
    if (i) {
      const shortSegment = shortenSegment(
        seg,
        normalizedSegment,
        optimParams,
        prevCommand
      );
      const absSegment = roundSegment(shortSegment, round);
      const absLength = segmentStringLength(absSegment);
      const relativeSegment = relativizeSegment(shortSegment, i, lastX, lastY);
      const relSegment = roundSegment(relativeSegment, round);
      const relLength = segmentStringLength(relSegment);
      result = absLength < relLength ? absSegment : relSegment;
    }
    const seglen = normalizedSegment.length;
    optimParams.x1 = +normalizedSegment[seglen - 2];
    optimParams.y1 = +normalizedSegment[seglen - 1];
    if (normalizedSegment[0] === "C" || normalizedSegment[0] === "Q") {
      optimParams.x2 = +normalizedSegment[seglen - 4];
      optimParams.y2 = +normalizedSegment[seglen - 3];
    } else {
      optimParams.x2 = null;
      optimParams.y2 = null;
    }
    return result;
  });
};
export {
  optimizePath
};
