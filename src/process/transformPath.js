import { getSVGMatrix } from "./getSVGMatrix.js";
import { projection2d } from "./projection2d.js";
import { defaultOptions } from "../options/options.js";
import { iterate } from "./iterate.js";
import { parsePathString } from "../parser/parsePathString.js";
import { absolutizeSegment } from "./absolutizeSegment.js";
import { arcToCubic } from "./arcToCubic.js";
const transform2D = (path, a, b, c, d, e, f, originX, originY) => {
  const result = [];
  let x = 0;
  let y = 0;
  let lx = 0;
  let ly = 0;
  let ox = 0;
  let oy = 0;
  let omx = 0;
  let omy = 0;
  for (let i = 0, len = path.length; i < len; i += 1) {
    const seg = path[i];
    const pathCommand = seg[0];
    const commandCode = pathCommand.charCodeAt(0);
    const isRelative = commandCode >= 97;
    const absCommand = isRelative ? String.fromCharCode(commandCode - 32) : pathCommand;
    const outCommand = absCommand;
    if (absCommand === "Z") {
      result.push(["Z"]);
      ox = omx;
      oy = omy;
      continue;
    }
    if (absCommand === "V") {
      const absY = seg[1] + (isRelative ? oy : 0);
      lx = a * ox + c * absY + e - originX + originX;
      ly = b * ox + d * absY + f - originY + originY;
      if (x !== lx && y !== ly) {
        result.push(["L", lx, ly]);
      } else if (y === ly) {
        result.push(["H", lx]);
      } else if (x === lx) {
        result.push(["V", ly]);
      } else {
        result.push(["L", ox, absY]);
      }
      oy = absY;
      x = lx;
      y = ly;
      continue;
    }
    if (absCommand === "H") {
      const absX = seg[1] + (isRelative ? ox : 0);
      lx = a * absX + c * oy + e - originX + originX;
      ly = b * absX + d * oy + f - originY + originY;
      if (x !== lx && y !== ly) {
        result.push(["L", lx, ly]);
      } else if (y === ly) {
        result.push(["H", lx]);
      } else if (x === lx) {
        result.push(["V", ly]);
      } else {
        result.push(["L", absX, oy]);
      }
      ox = absX;
      x = lx;
      y = ly;
      continue;
    }
    if (absCommand === "A") {
      const absX = seg[6] + (isRelative ? ox : 0);
      const absY = seg[7] + (isRelative ? oy : 0);
      const cubics = arcToCubic(
        ox,
        oy,
        seg[1],
        seg[2],
        seg[3],
        seg[4],
        seg[5],
        absX,
        absY
      );
      const cubicsLen = cubics.length;
      let k = 0;
      if (cubicsLen > 0) {
        do {
          const piece = ["C"];
          const end = k + 6;
          for (let j = k; j < end; j += 2) {
            lx = a * cubics[j] + c * cubics[j + 1] + e - originX + originX;
            ly = b * cubics[j] + d * cubics[j + 1] + f - originY + originY;
            piece.push(lx, ly);
          }
          result.push(piece);
          k = end;
        } while (k < cubicsLen);
      } else {
        result.push(["C"]);
      }
      if (cubicsLen > 0) {
        ox = cubics[cubicsLen - 2];
        oy = cubics[cubicsLen - 1];
      } else {
        ox = absX;
        oy = absY;
      }
      x = lx;
      y = ly;
      continue;
    }
    if (absCommand === "L") {
      const absX = seg[1] + (isRelative ? ox : 0);
      const absY = seg[2] + (isRelative ? oy : 0);
      lx = a * absX + c * absY + e - originX + originX;
      ly = b * absX + d * absY + f - originY + originY;
      if (x !== lx && y !== ly) {
        result.push(["L", lx, ly]);
      } else if (y === ly) {
        result.push(["H", lx]);
      } else if (x === lx) {
        result.push(["V", ly]);
      } else {
        result.push(["L", absX, absY]);
      }
      ox = absX;
      oy = absY;
      x = lx;
      y = ly;
      continue;
    }
    {
      const piece = [outCommand];
      const segLen = seg.length;
      for (let j = 1; j < segLen; j += 2) {
        const absX = seg[j] + (isRelative ? ox : 0);
        const absY = seg[j + 1] + (isRelative ? oy : 0);
        lx = a * absX + c * absY + e - originX + originX;
        ly = b * absX + d * absY + f - originY + originY;
        piece.push(lx, ly);
      }
      result.push(piece);
      ox = seg[segLen - 2] + (isRelative ? ox : 0);
      oy = seg[segLen - 1] + (isRelative ? oy : 0);
      if (absCommand === "M") {
        omx = ox;
        omy = oy;
      }
      x = lx;
      y = ly;
    }
  }
  return result;
};
const transformPath = (pathInput, transform) => {
  const path = parsePathString(pathInput);
  const transformProps = transform && Object.keys(transform);
  if (!transform || transformProps && !transformProps.length) {
    return path.slice(0);
  }
  const origin = (transform.origin ?? defaultOptions.origin).slice(0);
  const matrixInstance = getSVGMatrix({ ...transform, origin });
  if (matrixInstance.isIdentity) return path.slice(0);
  if (matrixInstance.is2D) {
    return transform2D(
      path,
      matrixInstance.a,
      matrixInstance.b,
      matrixInstance.c,
      matrixInstance.d,
      matrixInstance.e,
      matrixInstance.f,
      origin[0],
      origin[1]
    );
  }
  let x = 0;
  let y = 0;
  let lx = 0;
  let ly = 0;
  let j = 0;
  let jj = 0;
  return iterate(path, (seg, index, lastX, lastY) => {
    const [pathCommand] = seg;
    const absCommand = pathCommand.toUpperCase();
    const isRelative = absCommand !== pathCommand;
    const absoluteSegment = isRelative ? absolutizeSegment(seg, index, lastX, lastY) : seg.slice(0);
    let result = absCommand === "A" ? ["C"].concat(
      arcToCubic(
        lastX,
        lastY,
        absoluteSegment[1],
        absoluteSegment[2],
        absoluteSegment[3],
        absoluteSegment[4],
        absoluteSegment[5],
        absoluteSegment[6],
        absoluteSegment[7]
      )
    ) : absCommand === "V" ? ["L", lastX, absoluteSegment[1]] : absCommand === "H" ? ["L", absoluteSegment[1], lastY] : absoluteSegment;
    const isLongArc = result[0] === "C" && result.length > 7;
    if (isLongArc) {
      const tempSegment = result.slice(0, 7);
      path.splice(
        index + 1,
        0,
        ["C"].concat(result.slice(7))
      );
      result = tempSegment;
    }
    if (result[0] === "L") {
      [lx, ly] = projection2d(
        matrixInstance,
        [result[1], result[2]],
        origin
      );
      if (x !== lx && y !== ly) {
        result = ["L", lx, ly];
      } else if (y === ly) {
        result = ["H", lx];
      } else if (x === lx) {
        result = ["V", ly];
      }
    } else {
      for (j = 1, jj = result.length; j < jj; j += 2) {
        [lx, ly] = projection2d(matrixInstance, [+result[j], +result[j + 1]], origin);
        result[j] = lx;
        result[j + 1] = ly;
      }
    }
    x = lx;
    y = ly;
    return result;
  });
};
export {
  transformPath
};
