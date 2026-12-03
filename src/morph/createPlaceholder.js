const createPlaceholder = ([atx, aty]) => {
  const r = 1e-3;
  return [
    ["M", atx, aty],
    ["L", atx + r, aty],
    ["L", atx + r, aty + r],
    ["L", atx, aty + r],
    ["L", atx, aty],
    ["Z"]
  ];
};
export {
  createPlaceholder
};
