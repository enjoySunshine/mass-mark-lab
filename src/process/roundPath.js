import { defaultOptions } from "../options/options.js";
import { iterate } from "./iterate.js";
import { roundSegment } from "./roundSegment.js";
const roundPath = (path, roundOption) => {
  let { round } = defaultOptions;
  round = roundOption === "off" ? roundOption : typeof roundOption === "number" && roundOption >= 0 ? roundOption : typeof round === "number" && round >= 0 ? round : "off";
  if (round === "off") return path.slice(0);
  return iterate(path.slice(0), (segment) => {
    return roundSegment(segment, round);
  });
};
export {
  roundPath
};
