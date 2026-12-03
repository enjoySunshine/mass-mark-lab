import CSSMatrix from "../../vendor/dommatrix.js";
const translatePoint = (cssm, v) => {
  if (cssm.is2D) {
    return [
      cssm.a * v[0] + cssm.c * v[1] + cssm.e * v[3],
      cssm.b * v[0] + cssm.d * v[1] + cssm.f * v[3],
      0,
      1
    ];
  }
  let m = CSSMatrix.Translate(v[0], v[1], v[2]);
  [, , , m.m44] = v;
  m = cssm.multiply(m);
  return [m.m41, m.m42, m.m43, m.m44];
};
const projection2d = (m, point2D, origin) => {
  const [originX, originY, originZ] = origin;
  const [x, y, z] = translatePoint(m, [point2D[0], point2D[1], 0, 1]);
  const relativePositionX = x - originX;
  const relativePositionY = y - originY;
  const relativePositionZ = z - originZ;
  const numerator = Math.abs(originZ);
  const denominator = Math.abs(relativePositionZ);
  const factor = numerator === 0 || denominator === 0 ? 1 : numerator / denominator;
  return [relativePositionX * factor + originX, relativePositionY * factor + originY];
};
export {
  projection2d
};
