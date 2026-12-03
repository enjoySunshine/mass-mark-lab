import { normalizePath } from "../process/normalizePath.js";
import { isPolygonArray } from "../util/isPolygonArray.js";
import { isPolylineArray } from "../util/isPolylineArray.js";
import { isClosedPath } from "../util/isClosedPath.js";
import { error } from "../util/error.js";
const pathToPolyline = (path) => {
  const normal = normalizePath(path);
  if (!isPolygonArray(normal) && !isPolylineArray(normal)) {
    throw TypeError(`${error}: pathValue is not a polyline/polygon`);
  }
  if (!isClosedPath(normal)) {
    return normal;
  }
  const result = [normal[0]];
  const [mx, my] = normal[0].slice(1);
  for (let i = 1; i < normal.length; i++) {
    const seg = normal[i];
    if (seg[0].toUpperCase() === "Z") {
      result.push(["L", mx, my]);
    } else {
      result.push(seg);
    }
  }
  return result;
};
export {
  pathToPolyline
};
