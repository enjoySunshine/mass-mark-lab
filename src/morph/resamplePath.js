import { buildPathLengthTable } from "../util/pathLengthTable.js";
import { getSegmentFrame } from "../util/segmentFrame.js";
import { normalizePath } from "../process/normalizePath.js";
import { splitSubPaths } from "../process/splitSubPaths.js";
import { pathToCurve } from "../convert/pathToCurve.js";
import { getTAtBezierLength } from "../math/bezier.js";
import { splitCubicSegment } from "./splitCubicSegment.js";
const CONTROL_SHARE = 3;
const LENGTH_EPSILON = 1e-9;
const distributeIntervals = (lengths, extra) => {
  const shares = lengths.map(() => 0);
  if (extra <= 0) return shares;
  const total = lengths.reduce((sum, length) => sum + length, 0);
  if (total <= 0) return shares;
  const remainders = [];
  let used = 0;
  for (let i = 0; i < lengths.length; i += 1) {
    const exact = lengths[i] / total * extra;
    const whole = Math.floor(exact);
    shares[i] = whole;
    used += whole;
    remainders.push({ index: i, remainder: exact - whole });
  }
  remainders.sort((a, b) => b.remainder - a.remainder || a.index - b.index);
  let left = extra - used;
  for (let i = 0; left > 0 && remainders.length; i = (i + 1) % remainders.length) {
    shares[remainders[i].index] += 1;
    left -= 1;
  }
  return shares;
};
const buildKnots = (totalLength, intervals, boundaries) => {
  const breakpoints = [0];
  for (const boundary of boundaries) {
    if (boundary > breakpoints[breakpoints.length - 1] + LENGTH_EPSILON) {
      breakpoints.push(boundary);
    }
  }
  breakpoints.push(totalLength);
  const spanCount = breakpoints.length - 1;
  const knots = [];
  if (spanCount > intervals) {
    for (let i = 0; i <= intervals; i += 1) {
      knots.push(totalLength * i / intervals);
    }
    return knots;
  }
  const lengths = breakpoints.slice(1).map((value, index) => value - breakpoints[index]);
  const shares = distributeIntervals(lengths, intervals - spanCount);
  for (let i = 0; i < spanCount; i += 1) {
    const from = breakpoints[i];
    const to = breakpoints[i + 1];
    const count = shares[i] + 1;
    for (let j = 0; j < count; j += 1) {
      knots.push(from + (to - from) * j / count);
    }
  }
  knots.push(totalLength);
  return knots;
};
const findSegmentIndex = (measures, distance) => {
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
  return low;
};
const findNextDirection = (measures, index) => {
  for (let i = index + 1; i < measures.length; i += 1) {
    const measure = measures[i];
    if (measure.length <= 0) continue;
    const tangent = getSegmentFrame(
      measure.geometry,
      measure.startX,
      measure.startY,
      measure.endX,
      measure.endY,
      0,
      measure.length
    ).tangent;
    if (tangent.x || tangent.y) return tangent;
  }
  return null;
};
const END_EPSILON = 1e-9;
const getFrameAt = (table, distance) => {
  const { measures, totalLength } = table;
  const index = findSegmentIndex(measures, distance);
  const measure = measures[index];
  const rawOffset = distance - measure.lengthAtSegment;
  const atEnd = totalLength - distance <= totalLength * END_EPSILON;
  const offset = atEnd ? measure.length : Math.min(Math.max(rawOffset, 0), measure.length);
  const frame = getSegmentFrame(
    measure.geometry,
    measure.startX,
    measure.startY,
    measure.endX,
    measure.endY,
    offset,
    measure.length
  );
  let outgoing = frame.tangent;
  if (offset >= measure.length) {
    const next = findNextDirection(measures, index);
    if (next) outgoing = next;
  }
  return { point: frame.point, incoming: frame.tangent, outgoing };
};
const getFallbackCurveControls = (fromLength, toLength, from, to) => {
  const span = Math.max(0, toLength - fromLength);
  const fallback = span / CONTROL_SHARE;
  const hasFromDirection = from.outgoing.x !== 0 || from.outgoing.y !== 0;
  const hasToDirection = to.incoming.x !== 0 || to.incoming.y !== 0;
  return {
    start: hasFromDirection ? fallback : 0,
    end: hasToDirection ? fallback : 0
  };
};
const getSegmentBoundaries = (measures, totalLength) => {
  const boundaries = [];
  for (const measure of measures) {
    if (measure.geometry[0] === "M" || measure.length <= 0) continue;
    const end = measure.lengthAtSegment + measure.length;
    if (end > LENGTH_EPSILON && end < totalLength - LENGTH_EPSILON) {
      boundaries.push(end);
    }
  }
  return boundaries;
};
const findCurveSegmentIndex = (measures, distance) => {
  let low = 0;
  let high = measures.length - 1;
  let result = 0;
  while (low <= high) {
    const mid = low + high >> 1;
    if (measures[mid].lengthAtSegment <= distance) {
      result = mid;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return result;
};
const getExactCurveSegment = (measures, fromLength, toLength) => {
  const index = findCurveSegmentIndex(measures, fromLength);
  const measure = measures[index];
  const segmentStart = measure.lengthAtSegment;
  const segmentEnd = segmentStart + measure.length;
  if (toLength > segmentEnd + LENGTH_EPSILON) return null;
  const geometry = measure.geometry;
  const coordinates = [
    measure.startX,
    measure.startY,
    geometry[1],
    geometry[2],
    geometry[3],
    geometry[4],
    measure.endX,
    measure.endY
  ];
  const fromOffset = fromLength - segmentStart;
  const toOffset = toLength - segmentStart;
  const t0 = fromOffset <= LENGTH_EPSILON ? 0 : getTAtBezierLength(coordinates, Math.min(fromOffset, measure.length));
  const t1 = toOffset >= measure.length - LENGTH_EPSILON ? 1 : getTAtBezierLength(coordinates, Math.max(0, toOffset));
  let span;
  if (t0 <= 0) {
    const [first] = splitCubicSegment(...coordinates, t1);
    span = first;
  } else {
    const [, tail] = splitCubicSegment(...coordinates, t0);
    const ratio = Math.max(0, Math.min(1, (t1 - t0) / (1 - t0)));
    const [first] = splitCubicSegment(...tail, ratio);
    span = first;
  }
  return ["C", span[2], span[3], span[4], span[5], span[6], span[7]];
};
const resampleFromTable = (table, count, mode) => {
  const { measures, totalLength } = table;
  if (!measures.length) return [];
  const points = Math.max(1, Math.floor(count));
  const intervals = points - 1;
  if (totalLength <= 0) {
    return [["M", measures[0].endX, measures[0].endY]];
  }
  if (intervals <= 0) {
    return [["M", table.startX, table.startY]];
  }
  const boundaries = getSegmentBoundaries(measures, totalLength);
  const knots = buildKnots(totalLength, intervals, boundaries);
  const frames = knots.map((knot) => getFrameAt(table, knot));
  const curveMeasures = mode === "curve" ? measures.filter((measure) => measure.geometry[0] === "C" && measure.length > LENGTH_EPSILON) : [];
  const start = frames[0].point;
  const result = [["M", start.x, start.y]];
  for (let i = 1; i < knots.length; i += 1) {
    const from = frames[i - 1];
    const to = frames[i];
    if (mode === "curve") {
      const exact = getExactCurveSegment(curveMeasures, knots[i - 1], knots[i]);
      if (exact) {
        result.push(exact);
        continue;
      }
      const controls = getFallbackCurveControls(knots[i - 1], knots[i], from, to);
      const c1x = from.point.x + from.outgoing.x * controls.start;
      const c1y = from.point.y + from.outgoing.y * controls.start;
      const c2x = to.point.x - to.incoming.x * controls.end;
      const c2y = to.point.y - to.incoming.y * controls.end;
      result.push(["C", c1x, c1y, c2x, c2y, to.point.x, to.point.y]);
    } else {
      result.push(["L", to.point.x, to.point.y]);
    }
  }
  return mode === "curve" ? result : result;
};
const resampleNormalizedPath = (path, count, mode) => {
  const source = mode === "curve" ? pathToCurve(path) : path;
  return resampleFromTable(buildPathLengthTable(source), count, mode);
};
const resamplePath = (pathInput, count, mode = "line") => {
  const path = normalizePath(pathInput);
  const result = [];
  for (const subPath of splitSubPaths(path)) {
    result.push(...resampleNormalizedPath(subPath, count, mode));
  }
  return result;
};
export {
  resampleFromTable,
  resampleNormalizedPath,
  resamplePath
};
