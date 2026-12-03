import { pathToAbsolute } from "../convert/pathToAbsolute.js";
import { normalizePath } from "./normalizePath.js";
import { iterate } from "./iterate.js";
const reverseSubPath = (absolutePath) => {
  const normalizedPath = normalizePath(absolutePath);
  const pLen = absolutePath.length;
  const isClosed = absolutePath[pLen - 1][0] === "Z";
  const endPoints = [];
  let endX = 0;
  let endY = 0;
  let subX = 0;
  let subY = 0;
  for (const seg of normalizedPath) {
    if (seg[0] === "M") {
      subX = +seg[1];
      subY = +seg[2];
      endX = subX;
      endY = subY;
    } else if (seg[0] === "Z") {
      endX = subX;
      endY = subY;
    } else {
      endX = +seg[seg.length - 2];
      endY = +seg[seg.length - 1];
    }
    endPoints.push([endX, endY]);
  }
  const reversedPath = iterate(absolutePath, (segment, i) => {
    const normalizedSegment = normalizedPath[i];
    const prevSeg = i && absolutePath[i - 1];
    const prevCommand = prevSeg && prevSeg[0];
    const nextSeg = absolutePath[i + 1];
    const nextCommand = nextSeg && nextSeg[0];
    const pathCommand = segment[0];
    const [x, y] = endPoints[i ? i - 1 : pLen - 1];
    let result = segment;
    switch (pathCommand) {
      case "M":
        result = isClosed ? ["Z"] : [pathCommand, x, y];
        break;
      case "A":
        result = [
          pathCommand,
          segment[1],
          segment[2],
          segment[3],
          segment[4],
          segment[5] === 1 ? 0 : 1,
          x,
          y
        ];
        break;
      case "C":
        if (nextSeg && nextCommand === "S") {
          result = ["S", segment[1], segment[2], x, y];
        } else {
          result = [pathCommand, segment[3], segment[4], segment[1], segment[2], x, y];
        }
        break;
      case "S":
        if (nextSeg && nextCommand === "S") {
          result = [pathCommand, normalizedSegment[1], normalizedSegment[2], x, y];
        } else {
          result = [
            "C",
            normalizedSegment[3],
            normalizedSegment[4],
            normalizedSegment[1],
            normalizedSegment[2],
            x,
            y
          ];
        }
        break;
      case "Q":
        if (nextSeg && nextCommand === "T") {
          result = ["T", x, y];
        } else {
          result = [pathCommand, segment[1], segment[2], x, y];
        }
        break;
      case "T": {
        const prevIsQuad = Boolean(prevCommand && "QT".includes(prevCommand));
        const nextIsT = Boolean(nextSeg && nextCommand === "T");
        const nextIsQuad = Boolean(nextSeg && nextCommand === "Q");
        if (nextIsT || !prevIsQuad && !nextIsQuad) {
          result = [pathCommand, x, y];
        } else {
          result = ["Q", normalizedSegment[1], normalizedSegment[2], x, y];
        }
        break;
      }
      case "Z":
        result = ["M", x, y];
        break;
      case "H":
        result = [pathCommand, x];
        break;
      case "V":
        result = [pathCommand, y];
        break;
      default:
        result = [pathCommand].concat(
          segment.slice(1, -2),
          x,
          y
        );
    }
    return result;
  });
  return isClosed ? reversedPath.reverse() : [reversedPath[0]].concat(reversedPath.slice(1).reverse());
};
const reversePath = (pathInput) => {
  const absolutePath = pathToAbsolute(pathInput);
  const subPaths = [];
  let subPath = [];
  for (const segment of absolutePath) {
    if (segment[0] === "M" && subPath.length) {
      subPaths.push(subPath);
      subPath = [];
    }
    subPath.push(segment);
  }
  if (subPath.length) {
    subPaths.push(subPath);
  }
  const reversed = subPaths.map((path) => reverseSubPath(path));
  return reversed.length === 1 ? reversed[0] : reversed.flat();
};
export {
  reversePath
};
