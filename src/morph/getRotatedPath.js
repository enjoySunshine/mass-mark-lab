import { error } from "../util/error.js";
function getRotation(a, idx) {
  const pathLen = a.length;
  const pointCount = pathLen - 1;
  const path = [];
  for (let i = 0; i < pathLen; i++) {
    let oldSegIdx = idx + i;
    let seg;
    if (i === 0 || a[oldSegIdx] && a[oldSegIdx][0] === "M") {
      seg = a[oldSegIdx];
      path.push(["M", ...seg.slice(-2)]);
      continue;
    }
    if (oldSegIdx >= pathLen) {
      oldSegIdx -= pointCount;
    }
    path.push(a[oldSegIdx]);
  }
  return path;
}
function getRotations(a) {
  const pathLen = a.length;
  const result = [];
  for (let idx = 0; idx < pathLen; idx++) {
    result.push(getRotation(a, idx));
  }
  return result;
}
const getSegmentDistanceSquared = (a, b) => {
  let distance = 0;
  for (let i = 1; i < a.length; i += 1) {
    const delta = Number(a[i]) - Number(b[i]);
    distance += delta * delta;
  }
  return distance;
};
const getStartDistanceSquared = (a, b) => {
  const dx = Number(a[a.length - 2]) - Number(b[b.length - 2]);
  const dy = Number(a[a.length - 1]) - Number(b[b.length - 1]);
  return dx * dx + dy * dy;
};
const getBestRotationIndex = (pathA, pathB) => {
  const pathLen = pathA.length;
  const pointCount = pathLen - 1;
  const firstTerms = [];
  const order = [];
  for (let idx = 0; idx < pathLen; idx++) {
    firstTerms.push(getStartDistanceSquared(pathA[idx], pathB[0]));
    order.push(idx);
  }
  order.sort((a, b) => {
    const first = firstTerms[a];
    const second = firstTerms[b];
    if (first < second) return -1;
    if (first > second) return 1;
    return a - b;
  });
  let bestIndex = 0;
  let minDistanceSq = Infinity;
  for (const idx of order) {
    let sumDistSq = firstTerms[idx];
    if (sumDistSq > minDistanceSq) continue;
    for (let i = 1; i < pathLen; i++) {
      const j = 1 + (idx + i - 1) % pointCount;
      sumDistSq += getSegmentDistanceSquared(pathA[j], pathB[i]);
      if (sumDistSq > minDistanceSq) break;
    }
    if (sumDistSq < minDistanceSq || sumDistSq === minDistanceSq && idx < bestIndex) {
      minDistanceSq = sumDistSq;
      bestIndex = idx;
    }
  }
  return bestIndex;
};
function getRotatedPath(pathA, pathB, computedRotations) {
  const segCountA = pathA.length;
  const segCountB = pathB.length;
  if (segCountA !== segCountB) {
    throw new TypeError(error + ": paths must have the same number of segments after equalization");
  }
  if (computedRotations) {
    let bestIndex = 0;
    let minDistanceSq = Infinity;
    for (let ri = 0; ri < computedRotations.length; ri++) {
      const rotation = computedRotations[ri];
      let sumDistSq = 0;
      for (let i = 0; i < rotation.length; i++) {
        sumDistSq += getSegmentDistanceSquared(rotation[i], pathB[i]);
      }
      if (sumDistSq < minDistanceSq) {
        minDistanceSq = sumDistSq;
        bestIndex = ri;
      }
    }
    return computedRotations[bestIndex];
  }
  return getRotation(pathA, getBestRotationIndex(pathA, pathB));
}
export {
  getRotatedPath,
  getRotation,
  getRotations
};
