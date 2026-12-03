import { measureSegments } from "./measureSegments.js";
const getTotalLength = (pathInput) => {
  const measures = measureSegments(pathInput);
  const last = measures[measures.length - 1];
  return last ? last.lengthAtSegment + last.length : 0;
};
export {
  getTotalLength
};
