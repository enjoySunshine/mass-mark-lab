const distanceToSegment = (point, start, end) => {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) {
    const px2 = point.x - start.x;
    const py2 = point.y - start.y;
    return Math.sqrt(px2 * px2 + py2 * py2);
  }
  let ratio = ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared;
  ratio = ratio < 0 ? 0 : ratio > 1 ? 1 : ratio;
  const px = point.x - (start.x + dx * ratio);
  const py = point.y - (start.y + dy * ratio);
  return Math.sqrt(px * px + py * py);
};
export {
  distanceToSegment
};
