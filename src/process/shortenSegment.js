import { defaultOptions } from "../options/options.js";
import { roundTo } from "../math/roundTo.js";
const shortenSegment = (segment, normalSegment, params, prevCommand) => {
  const [pathCommand] = segment;
  const { round: defaultRound } = defaultOptions;
  const round = typeof defaultRound === "number" ? defaultRound : (
    /* istanbul ignore next */
    4
  );
  const normalValues = normalSegment.slice(1);
  const { x2, y2, x, y } = params;
  const [nx, ny] = normalValues.slice(-2);
  const result = segment;
  if (!"TQ".includes(pathCommand)) {
    params.qx = null;
    params.qy = null;
  }
  if (pathCommand === "L") {
    if (roundTo(x, round) === roundTo(nx, round)) {
      return ["V", ny];
    } else if (roundTo(y, round) === roundTo(ny, round)) {
      return ["H", nx];
    }
  } else if (pathCommand === "C") {
    const [nx1, ny1] = normalValues;
    if ("CS".includes(prevCommand) && x2 != null && y2 != null && roundTo(nx1, round) === roundTo(x * 2 - x2, round) && roundTo(ny1, round) === roundTo(y * 2 - y2, round)) {
      return ["S", normalValues[2], normalValues[3], normalValues[4], normalValues[5]];
    }
  } else if (pathCommand === "Q") {
    const [qx, qy] = normalValues;
    params.qx = qx;
    params.qy = qy;
    if ("QT".includes(prevCommand) && x2 != null && y2 != null && roundTo(qx, round) === roundTo(x * 2 - x2, round) && roundTo(qy, round) === roundTo(y * 2 - y2, round)) {
      return ["T", normalValues[2], normalValues[3]];
    }
  }
  return result;
};
export {
  shortenSegment
};
