import { getLineLength, getPointAtLineLength } from "../math/lineTools.js";
import { getArcLength, getPointAtArcLength } from "../math/arcTools.js";
import { getCubicLength, getPointAtCubicLength } from "../math/cubicTools.js";
import { getPointAtQuadLength, getQuadLength } from "../math/quadTools.js";
import DISTANCE_EPSILON from "./distanceEpsilon.js";
const buildPathLengthTable = (path) => {
  const measures = [];
  let x = 0;
  let y = 0;
  let mx = 0;
  let my = 0;
  let totalLength = 0;
  let movetoCount = 0;
  for (const [index, segment] of path.entries()) {
    const command = segment[0];
    const measure = {
      segment,
      index,
      startX: x,
      startY: y,
      endX: x,
      endY: y,
      length: 0,
      lengthAtSegment: totalLength,
      geometry: segment
    };
    if (command === "M") {
      mx = segment[1];
      my = segment[2];
      measure.endX = mx;
      measure.endY = my;
      movetoCount += 1;
    } else if (command === "L") {
      measure.endX = segment[1];
      measure.endY = segment[2];
      measure.length = getLineLength(x, y, measure.endX, measure.endY);
    } else if (command === "C") {
      measure.endX = segment[5];
      measure.endY = segment[6];
      measure.length = getCubicLength(
        x,
        y,
        segment[1],
        segment[2],
        segment[3],
        segment[4],
        measure.endX,
        measure.endY
      );
    } else if (command === "Q") {
      measure.endX = segment[3];
      measure.endY = segment[4];
      measure.length = getQuadLength(
        x,
        y,
        segment[1],
        segment[2],
        measure.endX,
        measure.endY
      );
    } else if (command === "A") {
      measure.endX = segment[6];
      measure.endY = segment[7];
      measure.length = getArcLength(
        x,
        y,
        segment[1],
        segment[2],
        segment[3],
        segment[4],
        segment[5],
        measure.endX,
        measure.endY
      );
    } else if (command === "Z") {
      measure.endX = mx;
      measure.endY = my;
      measure.length = getLineLength(x, y, mx, my);
    }
    measures.push(measure);
    totalLength += measure.length;
    x = measure.endX;
    y = measure.endY;
  }
  const [startX, startY] = path[0]?.slice(1) ?? [];
  const last = measures[measures.length - 1];
  const isLoop = movetoCount === 1 && !!last && Math.hypot(last.endX - startX, last.endY - startY) <= DISTANCE_EPSILON;
  return { measures, totalLength, startX, startY, isLoop };
};
const buildPathLengthTableFromMeasures = (segmentMeasures) => {
  let movetoCount = 0;
  for (const measure of segmentMeasures) {
    if (measure.geometry[0] === "M") movetoCount += 1;
  }
  const first = segmentMeasures[0];
  const last = segmentMeasures[segmentMeasures.length - 1];
  const startX = first?.endX ?? 0;
  const startY = first?.endY ?? 0;
  const totalLength = last ? last.lengthAtSegment + last.length : 0;
  const isLoop = movetoCount === 1 && !!last && Math.hypot(last.endX - startX, last.endY - startY) <= DISTANCE_EPSILON;
  return { measures: segmentMeasures, totalLength, startX, startY, isLoop };
};
const getPointAtTable = (table, distance) => {
  const { measures, startX, startY } = table;
  if (!measures.length) return { x: 0, y: 0 };
  if (typeof distance !== "number" || Number.isNaN(distance) || distance < DISTANCE_EPSILON) {
    return { x: startX, y: startY };
  }
  let low = 0;
  let high = measures.length - 1;
  while (low < high) {
    const mid = low + high + 1 >> 1;
    if (measures[mid].lengthAtSegment < distance) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }
  const measure = measures[low];
  const { geometry: segment, startX: x1, startY: y1, endX, endY } = measure;
  const command = segment[0];
  const offset = distance - measure.lengthAtSegment;
  if (command === "M") {
    return { x: endX, y: endY };
  }
  if (command === "L") {
    return getPointAtLineLength(x1, y1, endX, endY, offset);
  }
  if (command === "C") {
    return getPointAtCubicLength(
      x1,
      y1,
      segment[1],
      segment[2],
      segment[3],
      segment[4],
      endX,
      endY,
      offset
    );
  }
  if (command === "Q") {
    return getPointAtQuadLength(
      x1,
      y1,
      segment[1],
      segment[2],
      endX,
      endY,
      offset
    );
  }
  if (command === "A") {
    return getPointAtArcLength(
      x1,
      y1,
      segment[1],
      segment[2],
      segment[3],
      segment[4],
      segment[5],
      endX,
      endY,
      offset
    );
  }
  return getPointAtLineLength(x1, y1, endX, endY, offset);
};
export {
  buildPathLengthTable,
  buildPathLengthTableFromMeasures,
  getPointAtTable
};
