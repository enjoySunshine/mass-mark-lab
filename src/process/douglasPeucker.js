import { distanceToSegment } from "../math/distanceToSegment.js";
const douglasPeucker = (points, tolerance) => {
  if (points.length < 3) return points.map((_point, index) => index);
  const keep = points.map(() => false);
  keep[0] = true;
  keep[points.length - 1] = true;
  const stack = [0, points.length - 1];
  while (stack.length) {
    const last = stack.pop();
    const first = stack.pop();
    const start = points[first];
    const end = points[last];
    let maxDistance = 0;
    let index = -1;
    for (let i = first + 1; i < last; i += 1) {
      const distance = distanceToSegment(points[i], start, end);
      if (distance > maxDistance) {
        maxDistance = distance;
        index = i;
      }
    }
    if (index === -1 || maxDistance <= tolerance) continue;
    keep[index] = true;
    const span = last - first;
    const edge = span >> 3;
    if (span > 8 && (index - first < edge || last - index < edge)) {
      const middle = first + (span >> 1);
      keep[middle] = true;
      if (index < middle) {
        stack.push(middle, last, index, middle, first, index);
      } else {
        stack.push(index, last, middle, index, first, middle);
      }
    } else {
      stack.push(index, last, first, index);
    }
  }
  return points.map((_point, index) => index).filter((index) => keep[index]);
};
export {
  douglasPeucker
};
