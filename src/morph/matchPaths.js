import { isPointInsideBBox } from "../intersect/isPointInsideBBox.js";
import { boundingBoxIntersect } from "../intersect/boundingBoxIntersect.js";
import { createPlaceholder } from "./createPlaceholder.js";
function getBestMatch(target, candidates) {
  const targetBBox = target.bbox;
  const potentialCandidates = [];
  for (let i = 0; i < candidates.length; i++) {
    const { bbox, size } = candidates[i];
    const dx = targetBBox.cx - bbox.cx;
    const dy = targetBBox.cy - bbox.cy;
    const centeredDistance = Math.sqrt(dx * dx + dy * dy);
    const sizeDifference = Math.abs(target.size - size) / Math.max(target.size, size, 1e-6);
    const hasOverlap = isPointInsideBBox(
      [targetBBox.x, targetBBox.y, targetBBox.x2, targetBBox.y2],
      [bbox.cx, bbox.cy]
    ) || isPointInsideBBox([bbox.x, bbox.y, bbox.x2, bbox.y2], [targetBBox.cx, targetBBox.cy]);
    const boxIntersect = boundingBoxIntersect(
      [targetBBox.x, targetBBox.y, targetBBox.x2, targetBBox.y2],
      [bbox.x, bbox.y, bbox.x2, bbox.y2]
    );
    potentialCandidates.push({
      index: i,
      hasOverlap,
      boxIntersect,
      sizeDifference,
      centeredDistance
    });
  }
  const overlaping = potentialCandidates.filter((c) => c.hasOverlap && c.boxIntersect);
  if (overlaping.length > 0) {
    let best = overlaping[0];
    for (let i = 1; i < overlaping.length; i++) {
      if (overlaping[i].centeredDistance < best.centeredDistance) {
        best = overlaping[i];
      }
    }
    return candidates.splice(best.index, 1)[0];
  }
  return null;
}
function matchPathFeatures(fromPaths, toPaths) {
  const from = [...fromPaths].sort((a, b) => b.size - a.size);
  const to = [...toPaths].sort((a, b) => b.size - a.size);
  const pairs = [];
  const unmatchedFrom = [];
  while (from.length > 0) {
    const fromPath = from.shift();
    const bestTo = getBestMatch(fromPath, to);
    if (bestTo) pairs.push([fromPath, bestTo]);
    else unmatchedFrom.push(fromPath);
  }
  return { pairs, unmatchedFrom, unmatchedTo: to };
}
function matchPaths(fromPaths, toPaths) {
  const { pairs, unmatchedFrom, unmatchedTo } = matchPathFeatures(fromPaths, toPaths);
  const result = pairs.map(([from, to]) => [from.path, to.path]);
  for (const from of unmatchedFrom) {
    const fromCentroid = [from.bbox.cx, from.bbox.cy];
    result.push([from.path, createPlaceholder(fromCentroid)]);
  }
  for (const to of unmatchedTo) {
    const toCentroid = [to.bbox.cx, to.bbox.cy];
    result.push([createPlaceholder(toCentroid), to.path]);
  }
  return result;
}
export {
  matchPathFeatures,
  matchPaths
};
