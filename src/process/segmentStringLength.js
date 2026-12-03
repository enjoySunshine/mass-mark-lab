const segmentStringLength = (segment) => {
  let length = String(segment[0]).length;
  for (let i = 1; i < segment.length; i += 1) {
    length += String(segment[i]).length;
  }
  return length;
};
export {
  segmentStringLength
};
