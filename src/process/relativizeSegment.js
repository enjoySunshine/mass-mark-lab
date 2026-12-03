const relativizeSegment = (segment, index, lastX, lastY) => {
  const [pathCommand] = segment;
  const relCommand = pathCommand.toLowerCase();
  const isRelative = pathCommand === relCommand;
  if (index === 0 || isRelative) return segment;
  if (relCommand === "a") {
    return [
      relCommand,
      segment[1],
      segment[2],
      segment[3],
      segment[4],
      segment[5],
      segment[6] - lastX,
      segment[7] - lastY
    ];
  } else if (relCommand === "v") {
    return [relCommand, segment[1] - lastY];
  } else if (relCommand === "h") {
    return [relCommand, segment[1] - lastX];
  } else if (relCommand === "l") {
    return [
      relCommand,
      segment[1] - lastX,
      segment[2] - lastY
    ];
  } else {
    const relValues = [];
    const seglen = segment.length;
    for (let j = 1; j < seglen; j += 1) {
      relValues.push(segment[j] - (j % 2 ? lastX : lastY));
    }
    return [relCommand].concat(relValues);
  }
};
export {
  relativizeSegment
};
