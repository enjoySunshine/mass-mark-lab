import { getSegmentFrame } from "../util/segmentFrame.js";
const getOffsetNodes = (measures, steps) => {
  const nodes = [];
  for (const measure of measures) {
    const command = measure.geometry[0];
    if (command === "M") continue;
    if (measure.length <= 0) continue;
    const isFirst = nodes.length === 0;
    if (command === "L" || command === "Z") {
      const dx = measure.endX - measure.startX;
      const dy = measure.endY - measure.startY;
      const length = Math.sqrt(dx * dx + dy * dy);
      const tx = dx / length;
      const ty = dy / length;
      nodes.push({
        x: measure.startX,
        y: measure.startY,
        tx,
        ty,
        corner: !isFirst
      });
      nodes.push({ x: measure.endX, y: measure.endY, tx, ty, corner: false });
      continue;
    }
    for (let i = 0; i <= steps; i += 1) {
      const frame = getSegmentFrame(
        measure.geometry,
        measure.startX,
        measure.startY,
        measure.endX,
        measure.endY,
        measure.length * i / steps,
        measure.length
      );
      nodes.push({
        x: frame.point.x,
        y: frame.point.y,
        tx: frame.tangent.x,
        ty: frame.tangent.y,
        corner: !isFirst && i === 0
      });
    }
  }
  const last = measures[measures.length - 1];
  if (nodes.length && last && last.geometry[0] === "Z") {
    const first = nodes[0];
    nodes.push({
      x: first.x,
      y: first.y,
      tx: first.tx,
      ty: first.ty,
      corner: true
    });
  }
  return nodes;
};
export {
  getOffsetNodes
};
