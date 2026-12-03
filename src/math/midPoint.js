const midPoint = ([ax, ay], [bx, by], t) => {
  return [ax + (bx - ax) * t, ay + (by - ay) * t];
};
export {
  midPoint
};
