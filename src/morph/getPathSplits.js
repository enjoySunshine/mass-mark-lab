import { measureSegments } from "../util/measureSegments.js";
import { error } from "../util/error.js";
function getPathSplits(path, target) {
  if (!Number.isFinite(target)) {
    throw new TypeError(`${error}: target must be a finite number`);
  }
  if (target < 2) throw new TypeError(`${error}: target must be >= 2`);
  const measures = measureSegments(path);
  const segmentCount = measures.length;
  if (!segmentCount) return [];
  const lengths = measures.map(({ length }) => length);
  const totalLength = lengths.reduce((total, length) => total + length, 0);
  if (!totalLength) return Array(segmentCount).fill(1);
  const effectiveTarget = Math.max(Math.floor(target), segmentCount);
  const idealSegLen = totalLength / effectiveTarget;
  const splits = Array(segmentCount).fill(1);
  let totalAllocated = 1;
  for (let i = 1; i < segmentCount; i += 1) {
    const segLen = lengths[i];
    const desired = segLen > idealSegLen ? Math.round(segLen / idealSegLen) : 1;
    splits[i] = desired;
    totalAllocated += desired;
  }
  let diff = effectiveTarget - totalAllocated;
  if (diff !== 0) {
    const candidates = [];
    for (let i = 1; i < segmentCount; i += 1) {
      if (lengths[i] > 0) {
        candidates.push([i, lengths[i]]);
      }
    }
    if (diff < 0) {
      candidates.sort((a, b) => a[1] - b[1]);
      while (diff < 0) {
        let changed = false;
        for (const [index] of candidates) {
          if (splits[index] > 1) {
            splits[index] -= 1;
            diff += 1;
            changed = true;
            if (diff === 0) break;
          }
        }
        if (!changed) break;
      }
    } else {
      candidates.sort((a, b) => b[1] - a[1]);
      while (diff > 0) {
        for (const [index] of candidates) {
          splits[index] += 1;
          diff -= 1;
          if (diff === 0) break;
        }
      }
    }
  }
  return splits;
}
export {
  getPathSplits
};
