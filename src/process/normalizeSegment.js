const normalizeSegment = (segment, params, prevCommand) => {
  const [pathCommand] = segment;
  const absCommand = pathCommand.toUpperCase();
  const isRelative = pathCommand !== absCommand;
  const { x, y } = params;
  if (!"TQ".includes(absCommand)) {
    params.qx = null;
    params.qy = null;
  }
  const absolute = (index) => {
    const value = segment[index];
    if (!isRelative) return value;
    return index % 2 === 1 ? value + x : value + y;
  };
  if (absCommand === "A") {
    return [
      "A",
      segment[1],
      segment[2],
      segment[3],
      segment[4],
      segment[5],
      segment[6] + (isRelative ? x : 0),
      segment[7] + (isRelative ? y : 0)
    ];
  } else if (absCommand === "H") {
    return ["L", absolute(1), y];
  } else if (absCommand === "V") {
    return ["L", x, segment[1] + (isRelative ? y : 0)];
  } else if (absCommand === "L") {
    return ["L", absolute(1), absolute(2)];
  } else if (absCommand === "M") {
    return ["M", absolute(1), absolute(2)];
  } else if (absCommand === "C") {
    return [
      "C",
      absolute(1),
      absolute(2),
      absolute(3),
      absolute(4),
      absolute(5),
      absolute(6)
    ];
  } else if (absCommand === "S") {
    const canReflect = prevCommand != null && "CS".includes(prevCommand);
    const x1 = canReflect && params.x2 != null ? x * 2 - params.x2 : x;
    const y1 = canReflect && params.y2 != null ? y * 2 - params.y2 : y;
    return ["C", x1, y1, absolute(1), absolute(2), absolute(3), absolute(4)];
  } else if (absCommand === "T") {
    const qx = params.qx != null ? x * 2 - params.qx : x;
    const qy = params.qy != null ? y * 2 - params.qy : y;
    params.qx = qx;
    params.qy = qy;
    return ["Q", qx, qy, absolute(1), absolute(2)];
  } else if (absCommand === "Q") {
    const nqx = absolute(1);
    const nqy = absolute(2);
    params.qx = nqx;
    params.qy = nqy;
    return ["Q", nqx, nqy, absolute(3), absolute(4)];
  } else if (absCommand === "Z") {
    return ["Z"];
  }
  return segment;
};
export {
  normalizeSegment
};
