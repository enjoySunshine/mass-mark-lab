import { error } from "../util/error.js";
import { iterate } from "../process/iterate.js";
function samplePolygon(path) {
  const points = [];
  let [mx, my] = [0, 0];
  iterate(path, (seg) => {
    const cmd = seg[0];
    if (cmd === "M") {
      [mx, my] = [seg[1], seg[2]];
      points.push([mx, my]);
    } else if (cmd === "L") {
      points.push([seg[1], seg[2]]);
    } else if (cmd === "C") {
      points.push([seg[5], seg[6]]);
    } else if (cmd === "Q") {
      points.push([seg[3], seg[4]]);
    } else if (cmd === "A") {
      points.push([seg[6], seg[7]]);
    } else if (cmd === "Z") {
      points.push([mx, my]);
    } else {
      throw new TypeError(`${error}: path command "${String(cmd)}" is not supported`);
    }
  });
  return points;
}
export {
  samplePolygon
};
