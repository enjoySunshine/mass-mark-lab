import { isDigit } from "./isDigit.js";
const isDigitStart = (code) => {
  return isDigit(code) || code === 43 || code === 45 || code === 46;
};
export {
  isDigitStart
};
