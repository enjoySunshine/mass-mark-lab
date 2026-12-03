import { paramsCounts } from "../parser/paramsCount.js";
const isPathArray = (path) => {
  return Array.isArray(path) && path.every((seg) => {
    const command = seg?.[0];
    if (typeof command !== "string") return false;
    const lk = command.toLowerCase();
    return paramsCounts[lk] === seg.length - 1 && "achlmqstvz".includes(lk) && seg.slice(1).every(Number.isFinite);
  }) && path.length > 0;
};
export {
  isPathArray
};
