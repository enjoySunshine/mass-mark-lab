const Tvalues = [
  -0.06405689286260563,
  0.06405689286260563,
  -0.1911188674736163,
  0.1911188674736163,
  -0.3150426796961634,
  0.3150426796961634,
  -0.4337935076260451,
  0.4337935076260451,
  -0.5454214713888396,
  0.5454214713888396,
  -0.6480936519369755,
  0.6480936519369755,
  -0.7401241915785544,
  0.7401241915785544,
  -0.820001985973903,
  0.820001985973903,
  -0.8864155270044011,
  0.8864155270044011,
  -0.9382745520027328,
  0.9382745520027328,
  -0.9747285559713095,
  0.9747285559713095,
  -0.9951872199970213,
  0.9951872199970213
];
const Cvalues = [
  0.12793819534675216,
  0.12793819534675216,
  0.1258374563468283,
  0.1258374563468283,
  0.12167047292780339,
  0.12167047292780339,
  0.1155056680537256,
  0.1155056680537256,
  0.10744427011596563,
  0.10744427011596563,
  0.09761865210411388,
  0.09761865210411388,
  0.08619016153195327,
  0.08619016153195327,
  0.0733464814110803,
  0.0733464814110803,
  0.05929858491543678,
  0.05929858491543678,
  0.04427743881741981,
  0.04427743881741981,
  0.028531388628933663,
  0.028531388628933663,
  0.0123412297999872,
  0.0123412297999872
];
const deriveBezier = (points) => {
  const dpoints = [];
  for (let p = points, d = p.length, c = d - 1; d > 1; d -= 1, c -= 1) {
    const list = [];
    for (let j = 0; j < c; j += 1) {
      list.push({
        x: c * (p[j + 1].x - p[j].x),
        y: c * (p[j + 1].y - p[j].y),
        t: 0
      });
    }
    dpoints.push(list);
    p = list;
  }
  return dpoints;
};
const computeBezier = (points, t) => {
  if (t === 0) {
    points[0].t = 0;
    return points[0];
  }
  const order = points.length - 1;
  if (t === 1) {
    points[order].t = 1;
    return points[order];
  }
  const mt = 1 - t;
  let p = points;
  if (order === 0) {
    points[0].t = t;
    return points[0];
  }
  if (order === 1) {
    return {
      x: mt * p[0].x + t * p[1].x,
      y: mt * p[0].y + t * p[1].y,
      t
    };
  }
  const mt2 = mt * mt;
  const t2 = t * t;
  let a = 0;
  let b = 0;
  let c = 0;
  let d = 0;
  if (order === 2) {
    p = [p[0], p[1], p[2], { x: 0, y: 0 }];
    a = mt2;
    b = mt * t * 2;
    c = t2;
  } else if (order === 3) {
    a = mt2 * mt;
    b = mt2 * t * 3;
    c = mt * t2 * 3;
    d = t * t2;
  }
  return {
    x: a * p[0].x + b * p[1].x + c * p[2].x + d * p[3].x,
    y: a * p[0].y + b * p[1].y + c * p[2].y + d * p[3].y,
    t
  };
};
const calculateBezier = (derivativeFn, t) => {
  const d = derivativeFn(t);
  const l = d.x * d.x + d.y * d.y;
  return Math.sqrt(l);
};
const bezierLength = (derivativeFn) => {
  return bezierLengthAtT(derivativeFn, 1);
};
const bezierLengthAtT = (derivativeFn, t) => {
  const z = t / 2;
  const len = Tvalues.length;
  let sum = 0;
  for (let i = 0, tMid; i < len; i++) {
    tMid = z * Tvalues[i] + z;
    sum += Cvalues[i] * calculateBezier(derivativeFn, tMid);
  }
  return z * sum;
};
const bezierSpeed = (points, t) => {
  const order = points.length - 1;
  const mt = 1 - t;
  if (order === 1) {
    const x = mt * points[0].x + t * points[1].x;
    const y = mt * points[0].y + t * points[1].y;
    return Math.sqrt(x * x + y * y);
  }
  if (order === 2) {
    const mt2 = mt * mt;
    const t2 = t * t;
    const a = mt2;
    const b = mt * t * 2;
    const c = t2;
    const x = a * points[0].x + b * points[1].x + c * points[2].x;
    const y = a * points[0].y + b * points[1].y + c * points[2].y;
    return Math.sqrt(x * x + y * y);
  }
  const d = computeBezier(points, t);
  return Math.sqrt(d.x * d.x + d.y * d.y);
};
const bezierLengthAtPoints = (points, t) => {
  const z = t / 2;
  const len = Tvalues.length;
  let sum = 0;
  for (let i = 0, tMid; i < len; i++) {
    tMid = z * Tvalues[i] + z;
    sum += Cvalues[i] * bezierSpeed(points, tMid);
  }
  return z * sum;
};
const getBezierPoints = (curve) => {
  const points = [];
  for (let idx = 0, len = curve.length, step = 2; idx < len; idx += step) {
    points.push({
      x: curve[idx],
      y: curve[idx + 1]
    });
  }
  return points;
};
const getBezierLengthAtT = (curve, t) => {
  const dpoints = deriveBezier(getBezierPoints(curve));
  return bezierLengthAtPoints(dpoints[0], t);
};
const getTAtBezierLength = (curve, distance) => {
  const dpoints = deriveBezier(getBezierPoints(curve));
  const points = dpoints[0];
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 25; i += 1) {
    const mid = (lo + hi) / 2;
    if (bezierLengthAtPoints(points, mid) < distance) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return (lo + hi) / 2;
};
const getBezierLength = (curve) => {
  const points = getBezierPoints(curve);
  const dpoints = deriveBezier(points);
  return bezierLengthAtPoints(dpoints[0], 1);
};
const CBEZIER_MINMAX_EPSILON = 1e-8;
const minmaxQ = ([v1, cp, v2]) => {
  const min = Math.min(v1, v2);
  const max = Math.max(v1, v2);
  if (cp >= v1 ? v2 >= cp : v2 <= cp) {
    return [min, max];
  }
  const E = (v1 * v2 - cp * cp) / (v1 - 2 * cp + v2);
  return E < min ? [E, max] : [min, E];
};
const minmaxC = ([v1, cp1, cp2, v2]) => {
  const K = v1 - 3 * cp1 + 3 * cp2 - v2;
  if (Math.abs(K) < CBEZIER_MINMAX_EPSILON) {
    if (v1 === v2 && v1 === cp1) {
      return [v1, v2];
    }
    return minmaxQ([v1, -0.5 * v1 + 1.5 * cp1, v1 - 3 * cp1 + 3 * cp2]);
  }
  const T = -v1 * cp2 + v1 * v2 - cp1 * cp2 - cp1 * v2 + cp1 * cp1 + cp2 * cp2;
  if (T <= 0) {
    return [Math.min(v1, v2), Math.max(v1, v2)];
  }
  const S = Math.sqrt(T);
  let min = Math.min(v1, v2);
  let max = Math.max(v1, v2);
  const L = v1 - 2 * cp1 + cp2;
  for (let R = (L + S) / K, i = 1; i <= 2; R = (L - S) / K, i++) {
    if (R > 0 && R < 1) {
      const Q = v1 * (1 - R) * (1 - R) * (1 - R) + cp1 * 3 * (1 - R) * (1 - R) * R + cp2 * 3 * (1 - R) * R * R + v2 * R * R * R;
      if (Q < min) {
        min = Q;
      }
      if (Q > max) {
        max = Q;
      }
    }
  }
  return [min, max];
};
const bezierTools = {
  bezierLength,
  bezierLengthAtT,
  calculateBezier,
  CBEZIER_MINMAX_EPSILON,
  computeBezier,
  Cvalues,
  deriveBezier,
  getBezierLength,
  getBezierLengthAtT,
  getBezierPoints,
  getTAtBezierLength,
  minmaxC,
  minmaxQ,
  Tvalues
};
export {
  CBEZIER_MINMAX_EPSILON,
  Cvalues,
  Tvalues,
  bezierLength,
  bezierLengthAtT,
  bezierTools,
  calculateBezier,
  computeBezier,
  deriveBezier,
  getBezierLength,
  getBezierLengthAtT,
  getBezierPoints,
  getTAtBezierLength,
  minmaxC,
  minmaxQ
};
