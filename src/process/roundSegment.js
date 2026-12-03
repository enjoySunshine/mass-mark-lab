import { roundTo } from "../math/roundTo.js";
const roundSegment = (segment, roundOption) => {
  const result = new Array(segment.length);
  for (let i = 0; i < segment.length; i += 1) {
    result[i] = i === 0 ? segment[0] : roundTo(segment[i], roundOption);
  }
  return result;
};
export {
  roundSegment
};
