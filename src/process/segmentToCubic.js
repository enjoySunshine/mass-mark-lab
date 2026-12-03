import { arcToCubic } from "./arcToCubic.js";
import { quadToCubic } from "./quadToCubic.js";
import { lineToCubic } from "./lineToCubic.js";
const segmentToCubic = (segment, params) => {
  const pathCommand = segment[0];
  const values = segment.slice(1).map(Number);
  const [x, y] = values;
  const { x1: px1, y1: py1 } = params;
  if (!"TQ".includes(pathCommand)) {
    params.qx = null;
    params.qy = null;
  }
  if (pathCommand === "M") {
    params.mx = x;
    params.my = y;
    params.x = x;
    params.y = y;
    return segment;
  } else if (pathCommand === "A") {
    return ["C"].concat(
      arcToCubic(
        px1,
        py1,
        values[0],
        values[1],
        values[2],
        values[3],
        values[4],
        values[5],
        values[6]
      )
    );
  } else if (pathCommand === "Q") {
    params.qx = x;
    params.qy = y;
    return ["C"].concat(
      quadToCubic(px1, py1, values[0], values[1], values[2], values[3])
    );
  } else if (pathCommand === "L") {
    return ["C"].concat(lineToCubic(px1, py1, x, y));
  } else if (pathCommand === "Z") {
    return ["C"].concat(lineToCubic(px1, py1, params.mx, params.my));
  }
  return segment;
};
export {
  segmentToCubic
};
