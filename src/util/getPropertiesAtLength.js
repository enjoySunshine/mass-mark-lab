import { measureSegments } from "./measureSegments.js";
import { getSegmentFrame } from "./segmentFrame.js";
const segmentLength = (measure) => measure.lengthAtSegment + measure.length - measure.lengthAtSegment;
const frameOf = (measure, offset = 0) => {
  if (!measure) {
    return {
      point: { x: 0, y: 0 },
      tangent: { x: 0, y: 0 },
      normal: { x: 0, y: 0 },
      angle: 0
    };
  }
  return getSegmentFrame(
    measure.geometry,
    measure.startX,
    measure.startY,
    measure.endX,
    measure.endY,
    offset,
    measure.length
  );
};
const getPropertiesFromMeasure = (measure, offset) => ({
  segment: measure.segment,
  index: measure.index,
  length: segmentLength(measure),
  lengthAtSegment: measure.lengthAtSegment,
  ...frameOf(measure, offset)
});
const getPropertiesFromMeasures = (measures, distance) => {
  const lastIndex = measures.length - 1;
  const segment = measures[0]?.segment ?? ["M", 0, 0];
  if (lastIndex <= 0 || !distance || distance < 0) {
    return {
      segment,
      index: 0,
      length: 0,
      lengthAtSegment: 0,
      ...frameOf(measures[0])
    };
  }
  const last = measures[lastIndex];
  const pathLength = last.lengthAtSegment + last.length;
  if (distance >= pathLength) {
    return {
      segment: last.segment,
      index: last.index,
      length: segmentLength(last),
      lengthAtSegment: last.lengthAtSegment,
      ...frameOf(last, distance - last.lengthAtSegment)
    };
  }
  let index = 1;
  for (let i = lastIndex; i > 0; i--) {
    if (measures[i].lengthAtSegment <= distance) {
      index = i;
      break;
    }
  }
  const measure = measures[index];
  return {
    segment: measure.segment,
    index: measure.index,
    length: segmentLength(measure),
    lengthAtSegment: measure.lengthAtSegment,
    ...frameOf(measure, distance - measure.lengthAtSegment)
  };
};
const getPropertiesAtLength = (pathInput, distance) => {
  return getPropertiesFromMeasures(measureSegments(pathInput), distance);
};
export {
  getPropertiesAtLength,
  getPropertiesFromMeasure,
  getPropertiesFromMeasures
};
