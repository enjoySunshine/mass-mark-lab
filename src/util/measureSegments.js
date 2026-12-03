import { getLineLength } from "../math/lineTools.js";
import { getArcLength } from "../math/arcTools.js";
import { getCubicLength } from "../math/cubicTools.js";
import { getQuadLength } from "../math/quadTools.js";
import { iterate } from "../process/iterate.js";
import { parsePathString } from "../parser/parsePathString.js";
import { absolutizeSegment } from "../process/absolutizeSegment.js";
const measureSegments = (pathInput) => {
  const path = parsePathString(pathInput);
  const measures = [];
  let paramX1 = 0;
  let paramY1 = 0;
  let paramX2 = 0;
  let paramY2 = 0;
  let paramQX = null;
  let paramQY = null;
  let pathCommand = "M";
  let mx = 0;
  let my = 0;
  let totalLength = 0;
  iterate(path, (seg, index, lastX, lastY) => {
    pathCommand = seg[0];
    const absCommand = pathCommand.toUpperCase();
    const isRelative = absCommand !== pathCommand;
    const absoluteSegment = isRelative ? absolutizeSegment(seg, index, lastX, lastY) : seg;
    const normalSegment = absCommand === "V" ? ["L", lastX, absoluteSegment[1]] : absCommand === "H" ? ["L", absoluteSegment[1], lastY] : absoluteSegment;
    pathCommand = normalSegment[0];
    if (!"TQ".includes(absCommand)) {
      paramQX = null;
      paramQY = null;
    }
    let length = 0;
    let geometry = normalSegment;
    if (pathCommand === "M") {
      mx = normalSegment[1];
      my = normalSegment[2];
    } else if (pathCommand === "L") {
      length = getLineLength(lastX, lastY, normalSegment[1], normalSegment[2]);
    } else if (pathCommand === "A") {
      length = getArcLength(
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
      geometry = [
        "C",
        cp1x,
        cp1y,
        normalSegment[1],
        normalSegment[2],
        normalSegment[3],
        normalSegment[4]
      ];
      length = getCubicLength(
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
      length = getCubicLength(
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
      geometry = [
        "Q",
        paramQX,
        paramQY,
        normalSegment[1],
        normalSegment[2]
      ];
      length = getQuadLength(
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
      length = getQuadLength(
        lastX,
        lastY,
        normalSegment[1],
        normalSegment[2],
        normalSegment[3],
        normalSegment[4]
      );
    } else if (pathCommand === "Z") {
      length = getLineLength(lastX, lastY, mx, my);
    }
    const endX = pathCommand === "Z" ? mx : geometry[geometry.length - 2];
    const endY = pathCommand === "Z" ? my : geometry[geometry.length - 1];
    measures.push({
      segment: seg,
      index,
      length,
      lengthAtSegment: totalLength,
      startX: lastX,
      startY: lastY,
      endX,
      endY,
      geometry
    });
    totalLength += length;
    if (pathCommand === "Z") {
      paramX1 = mx;
      paramY1 = my;
    } else {
      paramX1 = normalSegment[normalSegment.length - 2];
      paramY1 = normalSegment[normalSegment.length - 1];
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
  return measures;
};
export {
  measureSegments
};
