import { pathToString } from "../convert/pathToString.js";
import { defaultOptions } from "../options/options.js";
import { error } from "./error.js";
import { isValidPath } from "./isValidPath.js";
import { isElement } from "./isElement.js";
import { shapeToPathArray } from "./shapeToPathArray.js";
import { shapeParams } from "./shapeParams.js";
const shapeToPath = (element, replace, ownerDocument) => {
  const doc = ownerDocument || document;
  const supportedShapes = Object.keys(shapeParams);
  const targetIsElement = isElement(element);
  const tagName = targetIsElement ? element.tagName : null;
  if (tagName === "path") {
    throw TypeError(`${error}: "${tagName}" is already SVGPathElement`);
  }
  if (tagName && supportedShapes.every((s) => tagName !== s)) {
    throw TypeError(`${error}: "${tagName}" is not SVGElement`);
  }
  const path = doc.createElementNS("http://www.w3.org/2000/svg", "path");
  const type = targetIsElement ? tagName : element.type;
  const shapeAttrs = shapeParams[type];
  const config = { type };
  const round = defaultOptions.round;
  const pathArray = shapeToPathArray(element);
  const description = pathArray && pathArray.length ? pathToString(pathArray, round) : "";
  if (targetIsElement) {
    shapeAttrs.forEach((p) => {
      config[p] = element.getAttribute(p);
    });
    for (let i = 0; i < element.attributes.length; i++) {
      const attr = element.attributes[i];
      if (attr && !shapeAttrs.includes(attr.name)) {
        path.setAttribute(attr.name, attr.value);
      }
    }
  } else {
    Object.assign(config, element);
    Object.keys(config).forEach((k) => {
      if (!shapeAttrs.includes(k) && k !== "type") {
        path.setAttribute(
          k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`),
          config[k]
        );
      }
    });
  }
  if (isValidPath(description)) {
    path.setAttribute("d", description);
    if (replace && targetIsElement) {
      element.before(path, element);
      element.remove();
    }
    return path;
  }
  return false;
};
export {
  shapeToPath
};
