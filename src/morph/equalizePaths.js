import { isMultiPath } from "../util/isMultiPath.js";
import { splitPath } from "../process/splitPath.js";
import { equalizeSegments, getDistance, getPathEnds } from "./equalizeSegments.js";
import { matchPathFeatures } from "./matchPaths.js";
import { createPlaceholder } from "./createPlaceholder.js";
import { normalizePath } from "../process/normalizePath.js";
import { reversePath } from "../process/reversePath.js";
import { polygonArea } from "../math/polygonTools.js";
import { samplePolygon } from "./samplePolygon.js";
import { classifyPaths } from "./classifyPaths.js";
import { getPathArea } from "../util/getPathArea.js";
const equalizePathsDefaults = {
  mode: "auto",
  // "line" | "curve" | "auto"
  strategy: "segment",
  // "segment" | "arcLength"
  align: true,
  roundValues: 4,
  // 4 decimals
  sampleSize: 10
};
const getPrimaryOuter = (outers) => {
  let primary;
  for (const outer of outers) {
    if (!primary || outer.size > primary.size) primary = outer;
  }
  return primary;
};
const getOuterDirection = (outers) => {
  const primary = getPrimaryOuter(outers);
  if (!primary) return 0;
  return Math.sign(getPathArea(primary.path));
};
const equalizePaths = (pathInput1, pathInput2, initialCfg = {}) => {
  const cfg = { ...equalizePathsDefaults, ...initialCfg };
  const p1 = normalizePath(pathInput1);
  const p2 = normalizePath(pathInput2);
  const multi1 = isMultiPath(p1);
  const multi2 = isMultiPath(p2);
  if (!multi1 && !multi2) {
    return equalizeSegments(p1, p2, cfg);
  }
  let path1 = p1;
  let path2 = p2;
  let multiPath1 = splitPath(path1);
  let multiPath2 = splitPath(path2);
  let classified1 = classifyPaths(multiPath1);
  let classified2 = classifyPaths(multiPath2);
  if (cfg.reverse === void 0) {
    const globalArea1 = polygonArea(samplePolygon(p1));
    const globalArea2 = polygonArea(samplePolygon(p2));
    if (Math.sign(globalArea1) < 0) path1 = reversePath(path1);
    if (Math.sign(globalArea2) < 0) path2 = reversePath(path2);
  } else if (cfg.reverse === true || cfg.reverse === "auto") {
    const direction1 = getOuterDirection(classified1.outers);
    const direction2 = getOuterDirection(classified2.outers);
    if (direction1 && direction2 && direction1 !== direction2) {
      let reverseFirst = false;
      if (cfg.reverse === "auto") {
        const outer1 = getPrimaryOuter(classified1.outers);
        const outer2 = getPrimaryOuter(classified2.outers);
        const ends1 = getPathEnds(outer1.path);
        const ends2 = getPathEnds(outer2.path);
        reverseFirst = getDistance(ends1.end, ends2.start) < getDistance(ends1.start, ends2.end);
      }
      if (reverseFirst) path1 = reversePath(path1);
      else path2 = reversePath(path2);
    }
  }
  if (path1 !== p1 || path2 !== p2) {
    multiPath1 = splitPath(path1);
    multiPath2 = splitPath(path2);
    classified1 = classifyPaths(multiPath1);
    classified2 = classifyPaths(multiPath2);
  }
  const outerMatches = matchPathFeatures(classified1.outers, classified2.outers);
  const innerMatches = matchPathFeatures(classified1.inners, classified2.inners);
  const featurePairs = [...outerMatches.pairs, ...innerMatches.pairs];
  const contourPairs = featurePairs.map(([from, to]) => [
    from.path,
    to.path
  ]);
  for (const feature of [...outerMatches.unmatchedFrom, ...innerMatches.unmatchedFrom]) {
    const centroid = [feature.bbox.cx, feature.bbox.cy];
    contourPairs.push([feature.path, createPlaceholder(centroid)]);
  }
  for (const feature of [...outerMatches.unmatchedTo, ...innerMatches.unmatchedTo]) {
    const centroid = [feature.bbox.cx, feature.bbox.cy];
    contourPairs.push([createPlaceholder(centroid), feature.path]);
  }
  const equalizedPairs = [];
  for (const [from, to] of contourPairs) {
    const [eqFrom, eqTo] = equalizeSegments(from, to, {
      ...cfg,
      reverse: false
    });
    equalizedPairs.push([eqFrom, eqTo]);
  }
  const finalFrom = equalizedPairs.map((p) => p[0]).flat();
  const finalTo = equalizedPairs.map((p) => p[1]).flat();
  return [finalFrom, finalTo];
};
export {
  equalizePaths
};
