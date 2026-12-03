const getLineLength = (x1, y1, x2, y2) => {
  const dx = x1 - x2;
  const dy = y1 - y2;
  return Math.sqrt(dx * dx + dy * dy);
};
const getPointAtLineLength = (x1, y1, x2, y2, distance) => {
  let point = { x: x1, y: y1 };
  if (typeof distance === "number") {
    const length = getLineLength(x1, y1, x2, y2);
    if (distance <= 0) {
      point = { x: x1, y: y1 };
    } else if (distance >= length) {
      point = { x: x2, y: y2 };
    } else {
      const ratio = distance / length;
      point = { x: x1 + (x2 - x1) * ratio, y: y1 + (y2 - y1) * ratio };
    }
  }
  return point;
};
const getLineBBox = (x1, y1, x2, y2) => {
  const { min, max } = Math;
  return [min(x1, x2), min(y1, y2), max(x1, x2), max(y1, y2)];
};
const lineTools = {
  getLineBBox,
  getLineLength,
  getPointAtLineLength
};
export {
  getLineBBox,
  getLineLength,
  getPointAtLineLength,
  lineTools
};
