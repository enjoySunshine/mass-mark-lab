import { error } from "../util/error.js";
import { normalizePath } from "./normalizePath.js";
import { splitSubPaths } from "./splitSubPaths.js";
import { buildPathLengthTable } from "../util/pathLengthTable.js";
import { samplePath } from "./samplePath.js";
import { douglasPeucker } from "./douglasPeucker.js";
import { fitCubic } from "./fitCubic.js";
const defaultTolerance = 1;
const MAX_SAMPLES = 2e4;
const SAMPLE_SHARE = 16;
const ACCEPTANCE = 0.8;
const simplifyPath = (pathInput, options) => {
  const tolerance = typeof options === "number" ? options : options?.tolerance ?? defaultTolerance;
  if (!Number.isFinite(tolerance) || tolerance <= 0) {
    throw new TypeError(`${error}: tolerance must be a positive number`);
  }
  const normalized = normalizePath(pathInput);
  if (!normalized.length) return [];
  const result = [];
  for (const subPath of splitSubPaths(normalized)) {
    const closed = subPath[subPath.length - 1][0] === "Z";
    const straight = subPath.slice(1).every(
      (segment) => segment[0] === "L" || segment[0] === "Z" || segment[0] === "A" && (segment[1] === 0 || segment[2] === 0)
    );
    const { totalLength } = buildPathLengthTable(subPath);
    const step = Math.max(tolerance / SAMPLE_SHARE, totalLength / MAX_SAMPLES);
    const samples = samplePath(subPath, step);
    const start = samples[0];
    if (straight) {
      const kept = douglasPeucker(samples, tolerance * ACCEPTANCE);
      result.push(["M", start.x, start.y]);
      const end = closed ? kept.length - 1 : kept.length;
      for (let i = 1; i < end; i += 1) {
        const point = samples[kept[i]];
        result.push(["L", point.x, point.y]);
      }
      if (closed) result.push(["Z"]);
      continue;
    }
    const originalCount = subPath.length - 1 - (closed ? 1 : 0);
    const points = samples.filter(
      (point, index) => index === 0 || point.x !== samples[index - 1].x || point.y !== samples[index - 1].y
    );
    const curves = originalCount > 1 && points.length > 1 ? fitCubic(points, tolerance * ACCEPTANCE) : [];
    if (!curves.length || curves.length >= originalCount) {
      result.push(...subPath);
      continue;
    }
    result.push(["M", start.x, start.y], ...curves);
    if (closed) result.push(["Z"]);
  }
  return result;
};
export {
  simplifyPath
};
