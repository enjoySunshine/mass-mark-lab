import CSSMatrix from "../../vendor/dommatrix.js";
import { defaultOptions } from "../options/options.js";
const getSVGMatrix = (transform) => {
  let matrix = new CSSMatrix();
  const origin = transform.origin ?? defaultOptions.origin;
  const [originX, originY] = origin;
  const { translate, rotate, skew, scale } = transform;
  if (Array.isArray(translate) && translate.length >= 2 && translate.every((x) => !Number.isNaN(+x)) && translate.some((x) => x !== 0)) {
    matrix = matrix.translate(...translate);
  } else if (typeof translate === "number" && !Number.isNaN(translate)) {
    matrix = matrix.translate(translate);
  }
  if (rotate || skew || scale) {
    matrix = matrix.translate(originX, originY);
    if (Array.isArray(rotate) && rotate.length >= 2 && rotate.every((x) => !Number.isNaN(+x)) && rotate.some((x) => x !== 0)) {
      matrix = matrix.rotate(...rotate);
    } else if (typeof rotate === "number" && !Number.isNaN(rotate)) {
      matrix = matrix.rotate(rotate);
    }
    if (Array.isArray(skew) && skew.length === 2 && skew.every((x) => !Number.isNaN(+x)) && skew.some((x) => x !== 0)) {
      matrix = skew[0] ? matrix.skewX(skew[0]) : matrix;
      matrix = skew[1] ? matrix.skewY(skew[1]) : matrix;
    } else if (typeof skew === "number" && !Number.isNaN(skew)) {
      matrix = matrix.skewX(skew);
    }
    if (Array.isArray(scale) && scale.length >= 2 && scale.every((x) => !Number.isNaN(+x)) && scale.some((x) => x !== 1)) {
      matrix = matrix.scale(...scale);
    } else if (typeof scale === "number" && !Number.isNaN(scale)) {
      matrix = matrix.scale(scale);
    }
    matrix = matrix.translate(-originX, -originY);
  }
  return matrix;
};
export {
  getSVGMatrix
};
