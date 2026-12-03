import { isDigit } from "./isDigit.js";
import { invalidPathValue } from "./invalidPathValue.js";
import { error } from "../util/error.js";
const scanParam = (path) => {
  const { max, pathValue, index: start } = path;
  let index = start;
  let hasCeiling = false;
  let hasDecimal = false;
  let hasDot = false;
  let ch;
  if (index >= max) {
    path.err = `${error}: ${invalidPathValue} at index ${index}, "pathValue" is missing param`;
    return;
  }
  ch = pathValue.charCodeAt(index);
  if (ch === 43 || ch === 45) {
    index += 1;
    ch = pathValue.charCodeAt(index);
  }
  if (!isDigit(ch) && ch !== 46) {
    path.err = `${error}: ${invalidPathValue} at index ${index}, "${pathValue[index]}" is not a number`;
    return;
  }
  if (ch !== 46) {
    index += 1;
    ch = pathValue.charCodeAt(index);
    while (index < max && isDigit(pathValue.charCodeAt(index))) {
      index += 1;
      hasCeiling = true;
    }
    ch = pathValue.charCodeAt(index);
  }
  if (ch === 46) {
    hasDot = true;
    index += 1;
    while (isDigit(pathValue.charCodeAt(index))) {
      index += 1;
      hasDecimal = true;
    }
    ch = pathValue.charCodeAt(index);
  }
  if (ch === 101 || ch === 69) {
    if (hasDot && !hasCeiling && !hasDecimal) {
      path.err = `${error}: ${invalidPathValue} at index ${index}, "${pathValue[index]}" invalid float exponent`;
      return;
    }
    index += 1;
    ch = pathValue.charCodeAt(index);
    if (ch === 43 || ch === 45) {
      index += 1;
    }
    if (index < max && isDigit(pathValue.charCodeAt(index))) {
      while (index < max && isDigit(pathValue.charCodeAt(index))) {
        index += 1;
      }
    } else {
      path.err = `${error}: ${invalidPathValue} at index ${index}, "${pathValue[index]}" invalid integer exponent`;
      return;
    }
  }
  path.index = index;
  path.param = scanNumber(pathValue, start, index);
  if (!Number.isFinite(path.param)) {
    path.err = `${error}: ${invalidPathValue} at index ${start}, "${pathValue.slice(
      start,
      index
    )}" is not a finite number`;
  }
};
const scanNumber = (str, start, end) => {
  let i = start;
  let sign = 1;
  let param = 0;
  let decimals = 0;
  let sigDigits = 0;
  let inFraction = false;
  let expSign = 1;
  let exp = 0;
  const ch = str.charCodeAt(i);
  if (ch === 43) {
    i += 1;
  } else if (ch === 45) {
    sign = -1;
    i += 1;
  }
  for (; i < end; i += 1) {
    const code = str.charCodeAt(i);
    if (code === 46) {
      inFraction = true;
    } else if (code === 101 || code === 69) {
      i += 1;
      const expCode = str.charCodeAt(i);
      if (expCode === 43) {
        i += 1;
      } else if (expCode === 45) {
        expSign = -1;
        i += 1;
      }
      for (; i < end; i += 1) {
        exp = exp * 10 + (str.charCodeAt(i) - 48);
      }
    } else {
      const digit = code - 48;
      if (digit !== 0 || param !== 0) {
        sigDigits += 1;
      }
      param = param * 10 + digit;
      if (inFraction) {
        decimals += 1;
      }
    }
  }
  if (sigDigits > 15 || sigDigits === 0) {
    return +str.slice(start, end);
  }
  const scale = expSign * exp - decimals;
  if (scale > 22 || scale < -22) {
    return +str.slice(start, end);
  }
  if (scale >= 0) {
    return sign * param * 10 ** scale;
  }
  return sign * param / 10 ** -scale;
};
export {
  scanParam
};
