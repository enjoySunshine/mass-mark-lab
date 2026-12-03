const isClosedPath = (path) => {
  if (!path.length) return false;
  return path[path.length - 1][0].toUpperCase() === "Z";
};
export {
  isClosedPath
};
