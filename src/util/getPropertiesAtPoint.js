import { buildPathLengthTableFromMeasures, getPointAtTable } from "./pathLengthTable.js";
import { getPropertiesFromMeasure } from "./getPropertiesAtLength.js";
import { measureSegments } from "./measureSegments.js";
import { parsePathString } from "../parser/parsePathString.js";
const distanceEpsilon = 1e-7;
const precisionShare = 1e-9;
const maxPrecisionFloor = 1e-6;
const minSamples = 64;
const maxSamples = 4096;
const maxScanStep = 8;
const findSegmentIndex = (measures, distance) => {
  if (distance <= 0) return 0;
  let low = 0;
  let high = measures.length - 1;
  while (low < high) {
    const mid = low + high + 1 >> 1;
    if (measures[mid].lengthAtSegment <= distance) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }
  return low;
};
const projectOnSegment = (point, startX, startY, endX, endY) => {
  const dx = endX - startX;
  const dy = endY - startY;
  const length = Math.hypot(dx, dy);
  if (!length) return { point: { x: startX, y: startY }, ratio: 0 };
  const ratio = ((point.x - startX) * dx + (point.y - startY) * dy) / (length * length);
  const clamped = Math.max(0, Math.min(1, ratio));
  return {
    point: { x: startX + dx * clamped, y: startY + dy * clamped },
    ratio: clamped
  };
};
const getPropertiesAtPoint = (pathInput, point) => {
  const path = parsePathString(pathInput);
  if (!path.length) {
    return { closest: { x: 0, y: 0 }, distance: Infinity };
  }
  const segmentMeasures = measureSegments(path);
  const table = buildPathLengthTableFromMeasures(segmentMeasures);
  const pathLength = table.totalLength;
  const isLoop = table.isLoop;
  const distanceTo = (p) => {
    const dx = p.x - point.x;
    const dy = p.y - point.y;
    return dx * dx + dy * dy;
  };
  const scanStep = pathLength ? Math.max(pathLength / maxSamples, Math.min(maxScanStep, pathLength / minSamples)) : maxScanStep;
  const candidates = [];
  let bestLength = 0;
  let bestDistance = Infinity;
  let bestPoint = { x: 0, y: 0 };
  let previousDistance = Infinity;
  let lastLength = 0;
  let lastDistance = Infinity;
  let lastPoint = { x: 0, y: 0 };
  let lastScannedLength = -1;
  const scan = (scanLength) => {
    if (scanLength <= lastScannedLength) return;
    lastScannedLength = scanLength;
    const scanPoint = getPointAtTable(table, scanLength);
    const scanDistance = distanceTo(scanPoint);
    if (lastDistance < scanDistance - scanDistance * distanceEpsilon && lastDistance <= previousDistance + previousDistance * distanceEpsilon) {
      candidates.push({
        length: lastLength,
        distance: lastDistance,
        point: lastPoint
      });
    }
    previousDistance = lastDistance;
    lastLength = scanLength;
    lastDistance = scanDistance;
    lastPoint = scanPoint;
    if (scanDistance < bestDistance) {
      bestLength = scanLength;
      bestDistance = scanDistance;
      bestPoint = scanPoint;
    }
  };
  for (const measure of segmentMeasures) {
    const segmentStart = measure.lengthAtSegment;
    const segmentEnd = segmentStart + measure.length;
    for (let scanLength = segmentStart; scanLength < segmentEnd; scanLength += scanStep) {
      scan(scanLength);
    }
    scan(segmentEnd);
  }
  if (lastDistance < previousDistance - previousDistance * distanceEpsilon) {
    candidates.push({
      length: lastLength,
      distance: lastDistance,
      point: lastPoint
    });
  }
  const refine = (start) => {
    let { length, distance } = start;
    let closest2 = start.point;
    let precision = scanStep / 2;
    let beforeLength = 0;
    let afterLength = 0;
    const precisionFloor = Math.min(Math.max(pathLength * precisionShare, 1e-9), maxPrecisionFloor);
    while (precision > precisionFloor) {
      beforeLength = length - precision;
      afterLength = length + precision;
      if (beforeLength < 0) {
        beforeLength = isLoop ? beforeLength + pathLength : -1;
      }
      if (afterLength > pathLength) {
        afterLength = isLoop ? afterLength - pathLength : pathLength + 1;
      }
      const before = beforeLength >= 0 && beforeLength <= pathLength ? getPointAtTable(table, beforeLength) : null;
      const after = afterLength >= 0 && afterLength <= pathLength ? getPointAtTable(table, afterLength) : null;
      const beforeDistance = before ? distanceTo(before) : Infinity;
      const afterDistance = after ? distanceTo(after) : Infinity;
      if (before && beforeDistance < distance) {
        closest2 = before;
        length = beforeLength;
        distance = beforeDistance;
      } else if (after && afterDistance < distance) {
        closest2 = after;
        length = afterLength;
        distance = afterDistance;
      } else {
        precision /= 2;
      }
    }
    const measure = segmentMeasures[findSegmentIndex(segmentMeasures, length)];
    const command = measure.geometry[0];
    if (command === "L" || command === "Z") {
      const { point: projected, ratio } = projectOnSegment(
        point,
        measure.startX,
        measure.startY,
        measure.endX,
        measure.endY
      );
      const dx = point.x - projected.x;
      const dy = point.y - projected.y;
      const projectedDistance = dx * dx + dy * dy;
      if (projectedDistance < distance) {
        closest2 = projected;
        distance = projectedDistance;
        length = measure.lengthAtSegment + ratio * measure.length;
      }
    }
    return { closest: closest2, distance, length, measure };
  };
  const best = refine({
    length: bestLength,
    distance: bestDistance,
    point: bestPoint
  });
  let closest = best.closest;
  let closestDistance = best.distance;
  let closestLength = best.length;
  let closestMeasure = best.measure;
  candidates.sort((a, b) => a.distance - b.distance);
  for (const candidate of candidates) {
    const refined = refine(candidate);
    if (refined.distance < closestDistance) {
      closest = refined.closest;
      closestDistance = refined.distance;
      closestLength = refined.length;
      closestMeasure = refined.measure;
    }
  }
  for (const measure of segmentMeasures) {
    const command = measure.geometry[0];
    let projected;
    let ratio = 0;
    if (command === "M") {
      projected = { x: measure.endX, y: measure.endY };
    } else if (command === "L" || command === "Z") {
      const projection = projectOnSegment(
        point,
        measure.startX,
        measure.startY,
        measure.endX,
        measure.endY
      );
      projected = projection.point;
      ratio = projection.ratio;
    } else {
      continue;
    }
    const dx = point.x - projected.x;
    const dy = point.y - projected.y;
    const projectedDistance = dx * dx + dy * dy;
    if (!Number.isFinite(projectedDistance) || projectedDistance >= closestDistance) continue;
    const projectedLength = measure.lengthAtSegment + ratio * measure.length;
    closest = projected;
    closestDistance = projectedDistance;
    closestLength = projectedLength;
    closestMeasure = measure;
  }
  const segment = getPropertiesFromMeasure(
    closestMeasure,
    Math.max(0, Math.min(closestMeasure.length, closestLength - closestMeasure.lengthAtSegment))
  );
  return { closest, distance: Math.sqrt(closestDistance), segment };
};
export {
  getPropertiesAtPoint
};
