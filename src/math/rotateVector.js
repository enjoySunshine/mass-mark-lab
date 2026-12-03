const rotateVector = (x, y, rad) => {
  const { sin, cos } = Math;
  const X = x * cos(rad) - y * sin(rad);
  const Y = x * sin(rad) + y * cos(rad);
  return { x: X, y: Y };
};
export {
  rotateVector
};
