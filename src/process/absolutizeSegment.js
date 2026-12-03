const absolutizeSegment = (segment, _index, lastX, lastY) => {
  const [pathCommand] = segment;
  const absCommand = pathCommand.toUpperCase();
  const isAbsolute = absCommand === pathCommand;
  if (isAbsolute) return segment;
  if (absCommand === "A") {
    return [
      absCommand,
      segment[1],
      segment[2],
      segment[3],
      segment[4],
      segment[5],
      segment[6] + lastX,
      segment[7] + lastY
    ];
  } else if (absCommand === "V") {
    return [absCommand, segment[1] + lastY];
  } else if (absCommand === "H") {
    return [absCommand, segment[1] + lastX];
  } else if (absCommand === "L") {
    return [
      absCommand,
      segment[1] + lastX,
      segment[2] + lastY
    ];
  } else if (absCommand === "C") {
    return [
      absCommand,
      segment[1] + lastX,
      segment[2] + lastY,
      segment[3] + lastX,
      segment[4] + lastY,
      segment[5] + lastX,
      segment[6] + lastY
    ];
  } else {
    const absValues = [];
    const seglen = segment.length;
    for (let j = 1; j < seglen; j += 1) {
      absValues.push(segment[j] + (j % 2 ? lastX : lastY));
    }
    return [absCommand].concat(absValues);
  }
};
export {
  absolutizeSegment
};
