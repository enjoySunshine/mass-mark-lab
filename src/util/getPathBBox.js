import { iterate } from "../process/iterate.js";
import { getLineBBox } from "../math/lineTools.js";
import { getArcBBox } from "../math/arcTools.js";
import { getCubicBBox } from "../math/cubicTools.js";
import { getQuadBBox } from "../math/quadTools.js";
import { parsePathString } from "../parser/parsePathString.js";
import { absolutizeSegment } from "../process/absolutizeSegment.js";
const emptyBBox = {
  x: 0,
  y: 0,
  width: 0,
  height: 0,
  x2: 0,
  y2: 0,
  cx: 0,
  cy: 0,
  cz: 0
};
const getPathBBox = (pathInput) => {
  if (!pathInput) {
    return { ...emptyBBox };
  }
  const path = parsePathString(pathInput);
  if (!path.length) {
    return { ...emptyBBox };
  }
  let pathCommand = "M";
  let mx = 0;
  let my = 0;
  const { max, min } = Math;
  let xMin = Infinity;
  let yMin = Infinity;
  let xMax = -Infinity;
  let yMax = -Infinity;
  let minX = 0;
  let minY = 0;
  let maxX = 0;
  let maxY = 0;
  let paramX1 = 0;
  let paramY1 = 0;
  let paramX2 = 0;
  let paramY2 = 0;
  let paramQX = null;
  let paramQY = null;
  iterate(path, (seg, index, lastX, lastY) => {
    [pathCommand] = seg;
    const commandCode = pathCommand.charCodeAt(0);
    const isRelative = commandCode >= 97;
    const absCommand = isRelative ? String.fromCharCode(commandCode - 32) : pathCommand;
    const absoluteSegment = isRelative ? absolutizeSegment(seg, index, lastX, lastY) : seg;
    const normalSegment = absCommand === "V" ? ["L", lastX, absoluteSegment[1]] : absCommand === "H" ? ["L", absoluteSegment[1], lastY] : absoluteSegment;
    [pathCommand] = normalSegment;
    if (absCommand !== "T" && absCommand !== "Q") {
      paramQX = null;
      paramQY = null;
    }
    if (pathCommand === "M") {
      [, mx, my] = normalSegment;
      minX = mx;
      minY = my;
      maxX = mx;
      maxY = my;
    } else if (pathCommand === "L") {
      [minX, minY, maxX, maxY] = getLineBBox(
        lastX,
        lastY,
        normalSegment[1],
        normalSegment[2]
      );
    } else if (pathCommand === "A") {
      [minX, minY, maxX, maxY] = getArcBBox(
        lastX,
        lastY,
        normalSegment[1],
        normalSegment[2],
        normalSegment[3],
        normalSegment[4],
        normalSegment[5],
        normalSegment[6],
        normalSegment[7]
      );
    } else if (pathCommand === "S") {
      const cp1x = paramX1 * 2 - paramX2;
      const cp1y = paramY1 * 2 - paramY2;
      [minX, minY, maxX, maxY] = getCubicBBox(
        lastX,
        lastY,
        cp1x,
        cp1y,
        normalSegment[1],
        normalSegment[2],
        normalSegment[3],
        normalSegment[4]
      );
    } else if (pathCommand === "C") {
      [minX, minY, maxX, maxY] = getCubicBBox(
        lastX,
        lastY,
        normalSegment[1],
        normalSegment[2],
        normalSegment[3],
        normalSegment[4],
        normalSegment[5],
        normalSegment[6]
      );
    } else if (pathCommand === "T") {
      paramQX = paramQX === null ? lastX : paramX1 * 2 - paramQX;
      paramQY = paramQY === null ? lastY : paramY1 * 2 - paramQY;
      [minX, minY, maxX, maxY] = getQuadBBox(
        lastX,
        lastY,
        paramQX,
        paramQY,
        normalSegment[1],
        normalSegment[2]
      );
    } else if (pathCommand === "Q") {
      paramQX = normalSegment[1];
      paramQY = normalSegment[2];
      [minX, minY, maxX, maxY] = getQuadBBox(
        lastX,
        lastY,
        normalSegment[1],
        normalSegment[2],
        normalSegment[3],
        normalSegment[4]
      );
    } else if (pathCommand === "Z") {
      [minX, minY, maxX, maxY] = getLineBBox(lastX, lastY, mx, my);
    }
    xMin = min(minX, xMin);
    yMin = min(minY, yMin);
    xMax = max(maxX, xMax);
    yMax = max(maxY, yMax);
    if (pathCommand === "Z") {
      paramX1 = mx;
      paramY1 = my;
    } else {
      const segLen = normalSegment.length;
      paramX1 = normalSegment[segLen - 2];
      paramY1 = normalSegment[segLen - 1];
    }
    if (pathCommand === "C") {
      paramX2 = normalSegment[3];
      paramY2 = normalSegment[4];
    } else if (pathCommand === "S") {
      paramX2 = normalSegment[1];
      paramY2 = normalSegment[2];
    } else {
      paramX2 = paramX1;
      paramY2 = paramY1;
    }
  });
  const width = xMax - xMin;
  const height = yMax - yMin;
  return {
    width,
    height,
    x: xMin,
    y: yMin,
    x2: xMax,
    y2: yMax,
    cx: xMin + width / 2,
    cy: yMin + height / 2,
    // an estimated guess
    cz: Math.max(width, height) + Math.min(width, height) / 2
  };
};
export {
  getPathBBox
};
