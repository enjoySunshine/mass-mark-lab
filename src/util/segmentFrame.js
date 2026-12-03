import {
  computeBezier,
  deriveBezier,
  getBezierPoints,
  getTAtBezierLength
} from "../math/bezier.js";
import { getPointAtCubicSegmentLength } from "../math/cubicTools.js";
import { getPointAtQuadSegmentLength } from "../math/quadTools.js";
import { arcLengthBetween, getArcProps } from "../math/arcTools.js";
const cleanZero = (value) => value === 0 ? 0 : value;
const normalizeVector = (x, y) => {
  const length = Math.sqrt(x * x + y * y);
  return length > 0 ? { x: cleanZero(x / length), y: cleanZero(y / length) } : { x: 0, y: 0 };
};
const frameFrom = (point, x, y) => {
  const tangent = normalizeVector(x, y);
  return {
    point: { x: cleanZero(point.x), y: cleanZero(point.y) },
    tangent,
    normal: { x: cleanZero(-tangent.y), y: cleanZero(tangent.x) },
    angle: Math.atan2(tangent.y, tangent.x) * 180 / Math.PI
  };
};
const lineFrame = (startX, startY, endX, endY, offset, length) => {
  const dx = endX - startX;
  const dy = endY - startY;
  const ratio = length > 0 ? Math.min(Math.max(offset / length, 0), 1) : 0;
  return frameFrom({ x: startX + dx * ratio, y: startY + dy * ratio }, dx, dy);
};
const cubicFrame = (coords, offset, length) => {
  const t = offset <= 0 ? 0 : offset >= length ? 1 : getTAtBezierLength(coords, offset);
  const point = getPointAtCubicSegmentLength(coords, t);
  const derivative = computeBezier(deriveBezier(getBezierPoints(coords))[0], t);
  return frameFrom(point, derivative.x, derivative.y);
};
const quadFrame = (coords, offset, length) => {
  const t = offset <= 0 ? 0 : offset >= length ? 1 : getTAtBezierLength(coords, offset);
  const point = getPointAtQuadSegmentLength(coords, t);
  const derivative = computeBezier(deriveBezier(getBezierPoints(coords))[0], t);
  return frameFrom(point, derivative.x, derivative.y);
};
const arcFrame = (startX, startY, RX, RY, rotation, LAF, SF, endX, endY, offset, length) => {
  const { center, rx, ry, startAngle, endAngle } = getArcProps(
    startX,
    startY,
    RX,
    RY,
    rotation,
    LAF,
    SF,
    endX,
    endY
  );
  if (rx === 0 || ry === 0) {
    return lineFrame(startX, startY, endX, endY, offset, length);
  }
  const sweepAngle = endAngle - startAngle;
  const { PI, cos, sin } = Math;
  const xRot = (rotation % 360 + 360) % 360;
  const xRotRad = xRot * (PI / 180);
  const tangentAt = (alpha2) => {
    const cosA = cos(alpha2);
    const sinA = sin(alpha2);
    return {
      x: -cos(xRotRad) * rx * sinA - sin(xRotRad) * ry * cosA,
      y: -sin(xRotRad) * rx * sinA + cos(xRotRad) * ry * cosA
    };
  };
  const pointAt = (alpha2) => {
    const ellipseX = rx * cos(alpha2);
    const ellipseY = ry * sin(alpha2);
    return {
      x: cos(xRotRad) * ellipseX - sin(xRotRad) * ellipseY + center.x,
      y: sin(xRotRad) * ellipseX + cos(xRotRad) * ellipseY + center.y
    };
  };
  if (length <= 0) {
    return frameFrom({ x: startX, y: startY }, 0, 0);
  }
  const direction = sweepAngle < 0 ? -1 : 1;
  if (offset <= 0) {
    const tangent2 = tangentAt(startAngle);
    return frameFrom({ x: startX, y: startY }, direction * tangent2.x, direction * tangent2.y);
  }
  if (offset >= length) {
    const tangent2 = tangentAt(endAngle);
    return frameFrom({ x: endX, y: endY }, direction * tangent2.x, direction * tangent2.y);
  }
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 25; i += 1) {
    const mid = (lo + hi) / 2;
    if (Math.abs(arcLengthBetween(rx, ry, startAngle, startAngle + sweepAngle * mid)) < offset) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  const alpha = startAngle + sweepAngle * ((lo + hi) / 2);
  const tangent = tangentAt(alpha);
  return frameFrom(pointAt(alpha), direction * tangent.x, direction * tangent.y);
};
const getSegmentFrame = (geometry, startX, startY, endX, endY, offset, length) => {
  const command = geometry[0];
  if (command === "M") {
    return frameFrom({ x: endX, y: endY }, 0, 0);
  }
  if (command === "L" || command === "Z") {
    return lineFrame(startX, startY, endX, endY, offset, length);
  }
  if (command === "C") {
    const coords = [
      startX,
      startY,
      geometry[1],
      geometry[2],
      geometry[3],
      geometry[4],
      endX,
      endY
    ];
    return cubicFrame(coords, offset, length);
  }
  if (command === "Q") {
    const coords = [
      startX,
      startY,
      geometry[1],
      geometry[2],
      endX,
      endY
    ];
    return quadFrame(coords, offset, length);
  }
  return arcFrame(
    startX,
    startY,
    geometry[1],
    geometry[2],
    geometry[3],
    geometry[4],
    geometry[5],
    endX,
    endY,
    offset,
    length
  );
};
export {
  cleanZero,
  getSegmentFrame
};
