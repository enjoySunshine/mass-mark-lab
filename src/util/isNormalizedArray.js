import { isAbsoluteArray } from "./isAbsoluteArray.js";
const isNormalizedArray = (path) => {
  return isAbsoluteArray(path) && path.every(([pc]) => "ACLMQZ".includes(pc));
};
export {
  isNormalizedArray
};
