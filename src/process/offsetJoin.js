const arcStep = Math.PI / 8;
const signedTurn = (from, to) => {
  const dot = from.tx * to.tx + from.ty * to.ty;
  const cross = from.tx * to.ty - from.ty * to.tx;
  return Math.atan2(cross, dot);
};
const intersectLines = (x1, y1, dx1, dy1, x2, y2, dx2, dy2) => {
  const denominator = dx1 * dy2 - dy1 * dx2;
  if (Math.abs(denominator) < 1e-12) return null;
  const ratio = ((x2 - x1) * dy2 - (y2 - y1) * dx2) / denominator;
  return [x1 + dx1 * ratio, y1 + dy1 * ratio];
};
const getJoinPoints = (cornerX, cornerY, from, to, distance, join, miterLimit) => {
  if (join === "round") {
    const turn = signedTurn(from, to);
    const startAngle = Math.atan2(from.y - cornerY, from.x - cornerX);
    const steps = Math.max(1, Math.ceil(Math.abs(turn) / arcStep));
    const points = [];
    for (let i = 1; i < steps; i += 1) {
      const angle = startAngle + turn * i / steps;
      points.push([cornerX + Math.cos(angle) * distance, cornerY + Math.sin(angle) * distance]);
    }
    return points;
  }
  if (join === "miter") {
    const miter = intersectLines(from.x, from.y, from.tx, from.ty, to.x, to.y, to.tx, to.ty);
    if (miter) {
      const miterLength = Math.hypot(miter[0] - cornerX, miter[1] - cornerY);
      if (miterLength <= miterLimit * distance) return [miter];
    }
  }
  return [];
};
const getCapPoints = (centerX, centerY, from, to, distance, cap, extensionX, extensionY) => {
  if (cap === "butt") return [];
  if (cap === "square") {
    return [
      [from[0] + extensionX * distance, from[1] + extensionY * distance],
      [to[0] + extensionX * distance, to[1] + extensionY * distance]
    ];
  }
  const startAngle = Math.atan2(from[1] - centerY, from[0] - centerX);
  const sweep = -Math.PI;
  const steps = Math.max(1, Math.ceil(Math.abs(sweep) / arcStep));
  const points = [];
  for (let i = 1; i < steps; i += 1) {
    const angle = startAngle + sweep * i / steps;
    points.push([centerX + Math.cos(angle) * distance, centerY + Math.sin(angle) * distance]);
  }
  return points;
};
export {
  getCapPoints,
  getJoinPoints,
  intersectLines,
  signedTurn
};
