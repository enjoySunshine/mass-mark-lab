import { isMultiPath } from "../util/isMultiPath.js";
import { normalizePath } from "../process/normalizePath.js";
import { equalizePaths } from "./equalizePaths.js";
import { equalizeSegments } from "./equalizeSegments.js";
import { error } from "../util/error.js";
const equalizeDefaults = {
  points: "auto",
  strategy: "segment",
  align: true,
  reverse: "auto",
  mode: "auto",
  roundValues: 4
};
const equalize = (pathInput1, pathInput2, initialCfg = {}) => {
  const { align, close, mode, points, reverse, roundValues, strategy } = {
    ...equalizeDefaults,
    ...initialCfg
  };
  if (typeof points === "number" && (!Number.isFinite(points) || points < 2)) {
    throw new TypeError(`${error}: points must be a number greater than 1`);
  }
  const p1 = normalizePath(pathInput1);
  const p2 = normalizePath(pathInput2);
  if (isMultiPath(p1) || isMultiPath(p2)) {
    return equalizePaths(p1, p2, {
      align,
      close,
      mode,
      reverse,
      roundValues,
      strategy,
      target: typeof points === "number" ? points : void 0
    });
  }
  return equalizeSegments(p1, p2, {
    align,
    close,
    mode,
    reverse,
    roundValues,
    strategy,
    target: typeof points === "number" ? points : void 0
  });
};
export {
  equalize
};
