import { defaultOptions } from "../options/options.js";
const pathToString = (path, roundOption) => {
  const pathLen = path.length;
  let { round } = defaultOptions;
  let segment = path[0];
  let result = "";
  round = roundOption === "off" ? roundOption : typeof roundOption === "number" && roundOption >= 0 ? roundOption : typeof round === "number" && round >= 0 ? round : "off";
  const pow = round === "off" ? 0 : 10 ** round;
  for (let i = 0; i < pathLen; i += 1) {
    segment = path[i];
    const pathCommand = segment[0];
    const segLen = segment.length;
    result += pathCommand;
    if (round === "off") {
      for (let j = 1; j < segLen; j += 1) {
        result += segment[j];
        if (j !== segLen - 1) result += " ";
      }
    } else {
      for (let j = 1; j < segLen; j += 1) {
        result += Math.round(segment[j] * pow) / pow;
        if (j !== segLen - 1) result += " ";
      }
    }
  }
  return result;
};
export {
  pathToString
};
