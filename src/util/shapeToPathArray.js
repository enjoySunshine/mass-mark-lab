import { error } from "./error.js";
import { parsePathString } from "../parser/parsePathString.js";
import { shapeParams } from "./shapeParams.js";
import { isPathArray } from "./isPathArray.js";
import { isElement } from "./isElement.js";
const getLinePath = (attr) => {
  let { x1, y1, x2, y2 } = attr;
  [x1, y1, x2, y2] = [x1, y1, x2, y2].map((a) => +a);
  return [
    ["M", x1, y1],
    ["L", x2, y2]
  ];
};
const getPolyPath = (attr) => {
  const pathArray = [];
  const points = (attr.points || "").trim().split(/[\s|,]/).map((a) => +a);
  let index = 0;
  while (index + 1 < points.length) {
    const x = points[index];
    const y = points[index + 1];
    if (Number.isFinite(x) && Number.isFinite(y)) {
      pathArray.push([pathArray.length ? "L" : "M", x, y]);
    }
    index += 2;
  }
  return attr.type === "polygon" && pathArray.length ? [...pathArray, ["z"]] : pathArray;
};
const getCirclePath = (attr) => {
  let { cx, cy, r } = attr;
  [cx, cy, r] = [cx, cy, r].map((a) => +a);
  return [
    ["M", cx - r, cy],
    ["a", r, r, 0, 1, 0, 2 * r, 0],
    ["a", r, r, 0, 1, 0, -2 * r, 0]
  ];
};
const getEllipsePath = (attr) => {
  let { cx, cy } = attr;
  let rx = attr.rx || 0;
  let ry = attr.ry || rx;
  [cx, cy, rx, ry] = [cx, cy, rx, ry].map((a) => +a);
  return [
    ["M", cx - rx, cy],
    ["a", rx, ry, 0, 1, 0, 2 * rx, 0],
    ["a", rx, ry, 0, 1, 0, -2 * rx, 0]
  ];
};
const getRectanglePath = (attr) => {
  const x = +attr.x || 0;
  const y = +attr.y || 0;
  const w = +attr.width;
  const h = +attr.height;
  const rxValue = attr.rx === void 0 || attr.rx === null ? void 0 : +attr.rx;
  const ryValue = attr.ry === void 0 || attr.ry === null ? void 0 : +attr.ry;
  let rx = rxValue ?? ryValue ?? 0;
  let ry = ryValue ?? rxValue ?? 0;
  if (rx > 0 && ry > 0) {
    rx = Math.min(rx, w / 2);
    ry = Math.min(ry, h / 2);
    return [
      ["M", x + rx, y],
      ["h", w - rx * 2],
      ["a", rx, ry, 0, 0, 1, rx, ry],
      ["v", h - ry * 2],
      ["a", rx, ry, 0, 0, 1, -rx, ry],
      ["h", -w + rx * 2],
      ["a", rx, ry, 0, 0, 1, -rx, -ry],
      ["v", -h + ry * 2],
      ["a", rx, ry, 0, 0, 1, rx, -ry],
      ["Z"]
    ];
  }
  return [["M", x, y], ["h", w], ["v", h], ["H", x], ["Z"]];
};
const shapeToPathArray = (element) => {
  const supportedShapes = Object.keys(shapeParams);
  const targetIsElement = isElement(element);
  const tagName = targetIsElement ? element.tagName : null;
  if (tagName && [...supportedShapes, "path"].every((s) => tagName !== s)) {
    throw TypeError(`${error}: "${tagName}" is not SVGElement`);
  }
  const type = targetIsElement ? tagName : element.type;
  const shapeAttrs = shapeParams[type];
  const config = { type };
  if (targetIsElement) {
    shapeAttrs.forEach((p) => {
      config[p] = element.getAttribute(p);
    });
  } else {
    Object.assign(config, element);
  }
  let pathArray = [];
  if (type === "circle") {
    pathArray = getCirclePath(config);
  } else if (type === "ellipse") {
    pathArray = getEllipsePath(config);
  } else if (["polyline", "polygon"].includes(type)) {
    pathArray = getPolyPath(config);
  } else if (type === "rect") {
    pathArray = getRectanglePath(config);
  } else if (type === "line") {
    pathArray = getLinePath(config);
  } else if (["glyph", "path"].includes(type)) {
    pathArray = parsePathString(
      targetIsElement ? element.getAttribute("d") || /* istanbul ignore next */
      "" : element.d || ""
    );
  }
  if (isPathArray(pathArray) && pathArray.length) {
    return pathArray;
  }
  return false;
};
export {
  getCirclePath,
  getEllipsePath,
  getLinePath,
  getPolyPath,
  getRectanglePath,
  shapeToPathArray
};
