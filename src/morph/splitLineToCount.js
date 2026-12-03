function splitLineToCount(x1, y1, x2, y2, count) {
  if (count <= 1) return [[x1, y1, x2, y2]];
  const result = [];
  let currentX = x1;
  let currentY = y1;
  let i = 0;
  while (i < count) {
    const t = 1 / (count - i);
    const nextX = currentX + t * (x2 - currentX);
    const nextY = currentY + t * (y2 - currentY);
    result.push([currentX, currentY, nextX, nextY]);
    currentX = nextX;
    currentY = nextY;
    i++;
  }
  return result;
}
export {
  splitLineToCount as default
};
