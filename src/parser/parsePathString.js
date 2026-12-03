import { scanSegment } from "./scanSegment.js";
import { skipSpaces } from "./skipSpaces.js";
import { PathParser } from "./pathParser.js";
import { error } from "../util/error.js";
const parsePathString = (pathInput) => {
  let path;
  if (typeof pathInput !== "string") {
    path = pathInput.slice(0);
  } else {
    const parser = new PathParser(pathInput);
    skipSpaces(parser);
    while (parser.index < parser.max && !parser.err.length) {
      scanSegment(parser);
    }
    if (parser.err.length) {
      throw TypeError(parser.err);
    }
    path = parser.segments;
  }
  const first = path[0];
  if (!first) return path;
  if (typeof first[0] !== "string") {
    throw new TypeError(`${error}: invalid path segment at index 0`);
  }
  if (first[0] === "m") {
    path[0] = ["M", first[1], first[2]];
  } else if (first[0] !== "M") {
    throw new TypeError(`${error}: path data must begin with a moveto command`);
  }
  return path;
};
export {
  parsePathString
};
