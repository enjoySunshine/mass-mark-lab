const splitSubPaths = (path) => {
  const result = [];
  let current = [];
  for (const segment of path) {
    if (segment[0] === "M") {
      if (current.length) result.push(current);
      current = [segment];
    } else {
      current.push(segment);
    }
  }
  if (current.length) result.push(current);
  return result;
};
export {
  splitSubPaths
};
