import { error } from "../util/error.js";
import { measureSegments } from "../util/measureSegments.js";
import { parsePathString } from "../parser/parsePathString.js";
import { polygonArea } from "../math/polygonTools.js";
import { roundTo } from "../math/roundTo.js";
import { cleanZero } from "../util/segmentFrame.js";
import { getOffsetNodes } from "./offsetNodes.js";
import { getCapPoints, getJoinPoints, intersectLines, signedTurn } from "./offsetJoin.js";
const sides = ["left", "right", "both"];
const joins = ["round", "miter", "bevel"];
const caps = ["butt", "square", "round"];
const resolveOptions = (options) => {
  const {
    side = "left",
    join = "miter",
    miterLimit = 4,
    cap = "butt",
    steps = 16,
    precision = 4
  } = options;
  if (!sides.includes(side)) {
    throw TypeError(`${error}: side must be one of "left", "right" or "both"`);
  }
  if (!joins.includes(join)) {
    throw TypeError(`${error}: join must be one of "round", "miter" or "bevel"`);
  }
  if (!caps.includes(cap)) {
    throw TypeError(`${error}: cap must be one of "butt", "square" or "round"`);
  }
  if (typeof miterLimit !== "number" || !Number.isFinite(miterLimit) || miterLimit <= 0) {
    throw TypeError(`${error}: miterLimit must be a positive number`);
  }
  if (!Number.isInteger(steps) || steps < 1) {
    throw TypeError(`${error}: steps must be an integer greater than 0`);
  }
  if (!Number.isInteger(precision) || precision < 0) {
    throw TypeError(`${error}: precision must be an integer of 0 or more`);
  }
  return { side, join, miterLimit, cap, steps, precision };
};
const groupSubPaths = (measures) => {
  const groups = [];
  let group = [];
  for (const measure of measures) {
    if (measure.geometry[0] === "M" && group.length) {
      groups.push(group);
      group = [];
    }
    group.push(measure);
  }
  if (group.length) groups.push(group);
  return groups;
};
const buildSidePolyline = (nodes, side, distance, options, closed) => {
  const { join, miterLimit } = options;
  const offsets = nodes.map((node) => ({
    x: node.x - side * node.ty * distance,
    y: node.y + side * node.tx * distance,
    tx: node.tx,
    ty: node.ty
  }));
  const points = [[offsets[0].x, offsets[0].y]];
  for (let i = 1; i < offsets.length; i += 1) {
    const from = offsets[i - 1];
    const to = offsets[i];
    let trimmed = false;
    if (nodes[i].corner) {
      const turn = signedTurn(from, to);
      if (Math.abs(turn) > 1e-9) {
        if (side * turn < 0) {
          points.push(
            ...getJoinPoints(nodes[i].x, nodes[i].y, from, to, distance, join, miterLimit)
          );
        } else {
          const intersection = intersectLines(
            from.x,
            from.y,
            from.tx,
            from.ty,
            to.x,
            to.y,
            to.tx,
            to.ty
          );
          if (intersection) {
            points[points.length - 1] = intersection;
            if (closed && i === offsets.length - 1) points[0] = intersection;
            trimmed = true;
          }
        }
      }
    }
    if (!trimmed) {
      const point = [to.x, to.y];
      if (!samePoint(points[points.length - 1], point)) points.push(point);
    }
  }
  return points;
};
const samePoint = (a, b) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;
const roundCoordinate = (value, precision) => cleanZero(roundTo(value, precision));
const toSegments = (points, closed, precision) => {
  const last = points[points.length - 1];
  const list = closed && points.length > 1 && samePoint(points[0], last) ? points.slice(0, -1) : points;
  const segments = [];
  if (!list.length) return segments;
  segments.push([
    "M",
    roundCoordinate(list[0][0], precision),
    roundCoordinate(list[0][1], precision)
  ]);
  for (let i = 1; i < list.length; i += 1) {
    segments.push([
      "L",
      roundCoordinate(list[i][0], precision),
      roundCoordinate(list[i][1], precision)
    ]);
  }
  if (closed) segments.push(["Z"]);
  return segments;
};
const offsetPath = (pathInput, distance, options) => {
  if (typeof distance !== "number" || !Number.isFinite(distance)) {
    throw TypeError(`${error}: distance must be a number`);
  }
  if (distance < 0) {
    throw TypeError(`${error}: distance must be a positive number`);
  }
  const resolved = resolveOptions(options ?? {});
  if (distance === 0) return parsePathString(pathInput);
  const measures = measureSegments(pathInput);
  const groups = groupSubPaths(measures);
  const result = [];
  for (const group of groups) {
    const nodes = getOffsetNodes(group, resolved.steps);
    const last = group[group.length - 1];
    const closed = Boolean(last && last.geometry[0] === "Z");
    if (!nodes.length) {
      const first = group[0];
      result.push(["M", first.endX, first.endY]);
      continue;
    }
    if (resolved.side === "both") {
      const left = buildSidePolyline(nodes, 1, distance, resolved, closed);
      const right = buildSidePolyline(nodes, -1, distance, resolved, closed);
      if (closed) {
        const leftArea = Math.abs(polygonArea(left));
        const rightArea = Math.abs(polygonArea(right));
        const outer = leftArea >= rightArea ? left : right;
        const inner = leftArea >= rightArea ? right : left;
        result.push(...toSegments(outer, true, resolved.precision));
        result.push(...toSegments([...inner].reverse(), true, resolved.precision));
        continue;
      }
      const start = nodes[0];
      const end = nodes[nodes.length - 1];
      const endCap = getCapPoints(
        end.x,
        end.y,
        left[left.length - 1],
        right[right.length - 1],
        distance,
        resolved.cap,
        end.tx,
        end.ty
      );
      const startCap = getCapPoints(
        start.x,
        start.y,
        right[0],
        left[0],
        distance,
        resolved.cap,
        -start.tx,
        -start.ty
      );
      const ring = [...left, ...endCap, ...[...right].reverse(), ...startCap];
      result.push(...toSegments(ring, true, resolved.precision));
      continue;
    }
    const side = resolved.side === "left" ? 1 : -1;
    const polyline = buildSidePolyline(nodes, side, distance, resolved, closed);
    result.push(...toSegments(polyline, closed, resolved.precision));
  }
  return result;
};
export {
  offsetPath
};
