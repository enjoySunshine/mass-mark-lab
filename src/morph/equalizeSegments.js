import { pathToCurve } from "../convert/pathToCurve.js";
import { pathToPolyline } from "./pathToPolyline.js";
import { reversePath } from "../process/reversePath.js";
import { normalizePath } from "../process/normalizePath.js";
import { splitLinePathToCount } from "./splitLinePathToCount.js";
import { splitCurvePathToCount } from "./splitCurvePathToCount.js";
import { samplePolygon } from "./samplePolygon.js";
import { polygonArea } from "../math/polygonTools.js";
import { getRotatedPath } from "./getRotatedPath.js";
import { fixPath } from "./fixPath.js";
import { isPolygonArray } from "../util/isPolygonArray.js";
import { isPolylineArray } from "../util/isPolylineArray.js";
import { getTotalLength } from "../util/getTotalLength.js";
import { isClosedPath } from "../util/isClosedPath.js";
import { roundPath } from "../process/roundPath.js";
import { resampleFromTable } from "./resamplePath.js";
import { buildPathLengthTable } from "../util/pathLengthTable.js";
const equalizeSegmentsDefaults = {
  mode: "auto",
  // "line" | "curve" | "auto"
  strategy: "segment",
  // "segment" | "arcLength"
  align: true,
  sampleSize: 10,
  // for line option
  roundValues: 4,
  // 4 decimals
  reverse: true,
  target: void 0
};
const getPathEnds = (path) => {
  const first = path[0];
  const start = { x: first[1], y: first[2] };
  let subStart = start;
  let end = start;
  for (const segment of path) {
    const command = segment[0];
    if (command === "M") {
      subStart = { x: segment[1], y: segment[2] };
      end = subStart;
    } else if (command === "Z") {
      end = subStart;
    } else {
      end = {
        x: segment[segment.length - 2],
        y: segment[segment.length - 1]
      };
    }
  }
  return { start, end };
};
const getDistance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const getArcLengthCount = (table1, table2, target) => {
  if (typeof target === "number") return Math.max(2, Math.floor(target));
  return Math.max(table1.measures.length, table2.measures.length, 2);
};
const equalizeSegments = (path1, path2, initialCfg = {}) => {
  const {
    align,
    close,
    mode,
    reverse,
    roundValues,
    strategy,
    target: initialTarget
  } = { ...equalizeSegmentsDefaults, ...initialCfg };
  const normalized1 = normalizePath(path1);
  const normalized2 = normalizePath(path2);
  const shouldClose = close ?? (isClosedPath(normalized1) || isClosedPath(normalized2));
  let p1 = fixPath(normalized1);
  let p2 = fixPath(normalized2);
  const bothPoly = (isPolygonArray(p1) || isPolylineArray(p1)) && (isPolygonArray(p2) || isPolylineArray(p2));
  const area1 = polygonArea(samplePolygon(p1));
  const area2 = polygonArea(samplePolygon(p2));
  if (reverse !== false && Math.sign(area1) !== Math.sign(area2)) {
    if (reverse === "auto") {
      const ends1 = getPathEnds(p1);
      const ends2 = getPathEnds(p2);
      if (getDistance(ends1.end, ends2.start) < getDistance(ends1.start, ends2.end)) {
        p1 = reversePath(p1);
      } else {
        p2 = reversePath(p2);
      }
    } else {
      p2 = reversePath(p2);
    }
  }
  if (strategy === "arcLength") {
    const resampleMode = mode === "curve" ? "curve" : mode === "line" ? "line" : bothPoly ? "line" : "curve";
    const source1 = resampleMode === "curve" ? pathToCurve(p1) : p1;
    const source2 = resampleMode === "curve" ? pathToCurve(p2) : p2;
    const table1 = buildPathLengthTable(source1);
    const table2 = buildPathLengthTable(source2);
    const count = getArcLengthCount(table1, table2, initialTarget);
    let equalP12 = resampleFromTable(table1, count, resampleMode);
    let equalP22 = resampleFromTable(table2, count, resampleMode);
    if (align !== false) equalP22 = getRotatedPath(equalP22, equalP12);
    if (typeof roundValues === "number" && roundValues !== 4) {
      equalP12 = roundPath(equalP12, roundValues);
      equalP22 = roundPath(equalP22, roundValues);
    }
    if (shouldClose) {
      equalP12.push(["Z"]);
      equalP22.push(["Z"]);
    }
    return [equalP12, equalP22];
  }
  let bothPolyline = bothPoly;
  if (bothPolyline && mode !== "curve") {
    p1 = pathToPolyline(p1);
    p2 = pathToPolyline(p2);
  } else {
    bothPolyline = false;
    p1 = pathToCurve(p1);
    p2 = pathToCurve(p2);
  }
  const segCount1 = p1.length;
  const segCount2 = p2.length;
  const minTarget = Math.max(segCount1, segCount2);
  let target = minTarget;
  if (typeof initialTarget !== "number") {
    const len1 = getTotalLength(p1);
    const len2 = getTotalLength(p2);
    const avgLen = (len1 + len2) / 2;
    const maxSegCount = Math.max(segCount1, segCount2);
    const avgSegLen = avgLen / maxSegCount;
    const idealSegCount = Math.max(minTarget, Math.round(avgLen / Math.max(avgSegLen, 1)));
    target = Math.min(idealSegCount, Math.max(segCount1, segCount2) * 3);
  } else {
    if (initialTarget >= minTarget) target = initialTarget;
    else {
      console.warn(
        'equalizeSegments "target" option: ' + initialTarget + ", expected >= " + minTarget
      );
    }
  }
  let equalP1 = p1;
  let equalP2 = p2;
  if (bothPolyline) {
    equalP1 = splitLinePathToCount(p1, target);
    equalP2 = splitLinePathToCount(p2, target);
  } else {
    equalP1 = splitCurvePathToCount(p1, target);
    equalP2 = splitCurvePathToCount(p2, target);
  }
  if (align !== false) equalP2 = getRotatedPath(equalP2, equalP1);
  if (typeof roundValues === "number" && roundValues !== 4) {
    equalP1 = roundPath(equalP1, roundValues);
    equalP2 = roundPath(equalP2, roundValues);
  }
  if (shouldClose) {
    equalP1.push(["Z"]);
    equalP2.push(["Z"]);
  }
  return [equalP1, equalP2];
};
export {
  equalizeSegments,
  getDistance,
  getPathEnds
};
