import { getPathBBox } from "../util/getPathBBox.js";
import { polygonArea } from "../math/polygonTools.js";
import { samplePolygon } from "./samplePolygon.js";
import { isPolygonArray } from "../util/isPolygonArray.js";
import { isPolylineArray } from "../util/isPolylineArray.js";
import { isPointInsideBBox } from "../intersect/isPointInsideBBox.js";
const classifyPaths = (paths) => {
  const features = paths.map((path) => {
    const signedArea = polygonArea(samplePolygon(path));
    const bbox = getPathBBox(path);
    return {
      isPoly: isPolygonArray(path) || isPolylineArray(path),
      size: bbox.width * bbox.height,
      path,
      signedArea,
      area: Math.abs(signedArea),
      bbox
    };
  });
  const outers = [];
  const inners = [];
  for (const feature of features) {
    const isInner = features.some(
      (other) => other !== feature && other.area > feature.area && isPointInsideBBox(
        [other.bbox.x, other.bbox.y, other.bbox.x2, other.bbox.y2],
        [feature.bbox.cx, feature.bbox.cy]
      )
    );
    if (isInner) {
      inners.push(feature);
    } else {
      outers.push(feature);
    }
  }
  return { outers, inners };
};
export {
  classifyPaths
};
