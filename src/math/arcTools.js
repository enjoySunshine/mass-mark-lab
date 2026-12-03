import { getPointAtLineLength } from "./lineTools.js";
import { Cvalues, Tvalues } from "./bezier.js";
const arcLengthAtAngle = (rx, ry, theta) => {
  const sign = theta < 0 ? -1 : 1;
  const absTheta = Math.abs(theta);
  const step = Math.PI / 2;
  let total = 0;
  let remaining = absTheta;
  let offset = 0;
  while (remaining > 0) {
    const span = Math.min(step, remaining);
    const z = span / 2;
    let sum = 0;
    for (let i = 0, len = Tvalues.length; i < len; i += 1) {
      const phi = offset + z * Tvalues[i] + z;
      sum += Cvalues[i] * Math.sqrt((rx * Math.sin(phi)) ** 2 + (ry * Math.cos(phi)) ** 2);
    }
    total += z * sum;
    offset += span;
    remaining -= span;
  }
  return sign * total;
};
const arcLengthBetween = (rx, ry, from, to) => {
  return arcLengthAtAngle(rx, ry, to) - arcLengthAtAngle(rx, ry, from);
};
const arcLength = (rx, ry, theta) => {
  return Math.abs(arcLengthAtAngle(rx, ry, theta));
};
const arcPoint = (cx, cy, rx, ry, alpha, theta) => {
  const { sin, cos } = Math;
  const cosA = cos(alpha);
  const sinA = sin(alpha);
  const x = rx * cos(theta);
  const y = ry * sin(theta);
  return [cx + cosA * x - sinA * y, cy + sinA * x + cosA * y];
};
const angleBetween = (v0, v1) => {
  const { x: v0x, y: v0y } = v0;
  const { x: v1x, y: v1y } = v1;
  const p = v0x * v1x + v0y * v1y;
  const n = Math.sqrt((v0x ** 2 + v0y ** 2) * (v1x ** 2 + v1y ** 2));
  const sign = v0x * v1y - v0y * v1x < 0 ? -1 : 1;
  return sign * Math.acos(Math.min(1, Math.max(-1, p / n)));
};
const getArcProps = (x1, y1, RX, RY, angle, LAF, SF, x, y) => {
  const { abs, sin, cos, sqrt, PI } = Math;
  let rx = abs(RX);
  let ry = abs(RY);
  const xRot = (angle % 360 + 360) % 360;
  const xRotRad = xRot * (PI / 180);
  if (x1 === x && y1 === y) {
    return {
      rx,
      ry,
      startAngle: 0,
      endAngle: 0,
      center: { x, y }
    };
  }
  if (rx === 0 || ry === 0) {
    return {
      rx,
      ry,
      startAngle: 0,
      endAngle: 0,
      center: { x: (x + x1) / 2, y: (y + y1) / 2 }
    };
  }
  const dx = (x1 - x) / 2;
  const dy = (y1 - y) / 2;
  const transformedPoint = {
    x: cos(xRotRad) * dx + sin(xRotRad) * dy,
    y: -sin(xRotRad) * dx + cos(xRotRad) * dy
  };
  const radiiCheck = transformedPoint.x ** 2 / rx ** 2 + transformedPoint.y ** 2 / ry ** 2;
  if (radiiCheck > 1) {
    rx *= sqrt(radiiCheck);
    ry *= sqrt(radiiCheck);
  }
  const cSquareNumerator = rx ** 2 * ry ** 2 - rx ** 2 * transformedPoint.y ** 2 - ry ** 2 * transformedPoint.x ** 2;
  const cSquareRootDenom = rx ** 2 * transformedPoint.y ** 2 + ry ** 2 * transformedPoint.x ** 2;
  let cRadicand = cSquareNumerator / cSquareRootDenom;
  cRadicand = cRadicand < 0 ? 0 : cRadicand;
  const cCoef = (LAF !== SF ? 1 : -1) * sqrt(cRadicand);
  const transformedCenter = {
    x: cCoef * (rx * transformedPoint.y / ry),
    y: cCoef * (-(ry * transformedPoint.x) / rx)
  };
  const center = {
    x: cos(xRotRad) * transformedCenter.x - sin(xRotRad) * transformedCenter.y + (x1 + x) / 2,
    y: sin(xRotRad) * transformedCenter.x + cos(xRotRad) * transformedCenter.y + (y1 + y) / 2
  };
  const startVector = {
    x: (transformedPoint.x - transformedCenter.x) / rx,
    y: (transformedPoint.y - transformedCenter.y) / ry
  };
  const startAngle = angleBetween({ x: 1, y: 0 }, startVector);
  const endVector = {
    x: (-transformedPoint.x - transformedCenter.x) / rx,
    y: (-transformedPoint.y - transformedCenter.y) / ry
  };
  let sweepAngle = angleBetween(startVector, endVector);
  if (!SF && sweepAngle > 0) {
    sweepAngle -= 2 * PI;
  } else if (SF && sweepAngle < 0) {
    sweepAngle += 2 * PI;
  }
  sweepAngle %= 2 * PI;
  const endAngle = startAngle + sweepAngle;
  return {
    center,
    startAngle,
    endAngle,
    rx,
    ry
  };
};
const getArcLength = (x1, y1, RX, RY, angle, LAF, SF, x, y) => {
  const { abs } = Math;
  if (RX === 0 || RY === 0) {
    return abs(Math.sqrt((x - x1) ** 2 + (y - y1) ** 2));
  }
  const { rx, ry, startAngle, endAngle } = getArcProps(x1, y1, RX, RY, angle, LAF, SF, x, y);
  return Math.abs(arcLengthBetween(rx, ry, startAngle, endAngle));
};
const getPointAtArcLength = (x1, y1, RX, RY, angle, LAF, SF, x, y, distance) => {
  let point = { x: x1, y: y1 };
  const { center, rx, ry, startAngle, endAngle } = getArcProps(
    x1,
    y1,
    RX,
    RY,
    angle,
    LAF,
    SF,
    x,
    y
  );
  if (typeof distance === "number") {
    const sweepAngle = endAngle - startAngle;
    const length = Math.abs(arcLengthBetween(rx, ry, startAngle, endAngle));
    if (rx === 0 || ry === 0) {
      return getPointAtLineLength(x1, y1, x, y, distance);
    }
    if (distance <= 0) {
      point = { x: x1, y: y1 };
    } else if (distance >= length) {
      point = { x, y };
    } else {
      const { PI, cos, sin } = Math;
      const xRot = (angle % 360 + 360) % 360;
      const xRotRad = xRot * (PI / 180);
      let lo = 0;
      let hi = 1;
      for (let i = 0; i < 25; i += 1) {
        const mid = (lo + hi) / 2;
        if (Math.abs(arcLengthBetween(rx, ry, startAngle, startAngle + sweepAngle * mid)) < distance) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      const alpha = startAngle + sweepAngle * ((lo + hi) / 2);
      const ellipseComponentX = rx * cos(alpha);
      const ellipseComponentY = ry * sin(alpha);
      point = {
        x: cos(xRotRad) * ellipseComponentX - sin(xRotRad) * ellipseComponentY + center.x,
        y: sin(xRotRad) * ellipseComponentX + cos(xRotRad) * ellipseComponentY + center.y
      };
    }
  }
  return point;
};
const getArcBBox = (x1, y1, RX, RY, angle, LAF, SF, x, y) => {
  const { min, max, tan, atan2, cos, PI } = Math;
  if (x1 === x && y1 === y) {
    return [x1, y1, x, y];
  }
  if (RX === 0 || RY === 0) {
    return [min(x1, x), min(y1, y), max(x1, x), max(y1, y)];
  }
  const { center, rx, ry, startAngle, endAngle } = getArcProps(
    x1,
    y1,
    RX,
    RY,
    angle,
    LAF,
    SF,
    x,
    y
  );
  const deltaAngle = endAngle - startAngle;
  const { x: cx, y: cy } = center;
  const alpha = angle * PI / 180;
  const tangent = tan(alpha);
  const theta = atan2(-ry * tangent, rx);
  const angle1 = theta;
  const angle2 = theta + PI;
  const angle3 = atan2(ry, rx * tangent);
  const angle4 = angle3 + PI;
  const flipped = cos(alpha) < 0;
  const rightAngle = flipped ? angle2 : angle1;
  const leftAngle = flipped ? angle1 : angle2;
  const topAngle = flipped ? angle3 : angle4;
  const bottomAngle = flipped ? angle4 : angle3;
  const xArray = [x1, x];
  const yArray = [y1, y];
  const span = Math.abs(deltaAngle);
  const clockwise = deltaAngle >= 0;
  const isOnArc = (extremum) => {
    const offset = clockwise ? ((extremum - startAngle) % (2 * PI) + 2 * PI) % (2 * PI) : ((startAngle - extremum) % (2 * PI) + 2 * PI) % (2 * PI);
    return offset <= span + 1e-9;
  };
  if (isOnArc(rightAngle)) {
    const p = arcPoint(cx, cy, rx, ry, alpha, rightAngle);
    xArray.push(p[0]);
    yArray.push(p[1]);
  }
  if (isOnArc(leftAngle)) {
    const p = arcPoint(cx, cy, rx, ry, alpha, leftAngle);
    xArray.push(p[0]);
    yArray.push(p[1]);
  }
  if (isOnArc(topAngle)) {
    const p = arcPoint(cx, cy, rx, ry, alpha, topAngle);
    xArray.push(p[0]);
    yArray.push(p[1]);
  }
  if (isOnArc(bottomAngle)) {
    const p = arcPoint(cx, cy, rx, ry, alpha, bottomAngle);
    xArray.push(p[0]);
    yArray.push(p[1]);
  }
  return [min(...xArray), min(...yArray), max(...xArray), max(...yArray)];
};
const arcTools = {
  angleBetween,
  arcLength,
  arcLengthAtAngle,
  arcLengthBetween,
  arcPoint,
  getArcBBox,
  getArcLength,
  getArcProps,
  getPointAtArcLength
};
export {
  angleBetween,
  arcLength,
  arcLengthAtAngle,
  arcLengthBetween,
  arcPoint,
  arcTools,
  getArcBBox,
  getArcLength,
  getArcProps,
  getPointAtArcLength
};
