const isPointInsideBBox = (bbox, [x, y]) => {
  const [minX, minY, maxX, maxY] = bbox;
  return x >= minX && x <= maxX && y >= minY && y <= maxY;
};
export {
  isPointInsideBBox
};
