const isMoveCommand = (code) => {
  switch (code | 32) {
    case 109:
    case 77:
      return true;
    default:
      return false;
  }
};
export {
  isMoveCommand
};
