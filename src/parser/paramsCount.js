const paramsCounts = {
  a: 7,
  c: 6,
  h: 1,
  l: 2,
  m: 2,
  r: 4,
  q: 4,
  s: 4,
  t: 2,
  v: 1,
  z: 0
};
const paramsCountsByCode = new Uint8Array(128);
for (const [command, count] of Object.entries(paramsCounts)) {
  const code = command.charCodeAt(0);
  paramsCountsByCode[code] = count;
  paramsCountsByCode[code - 32] = count;
}
export {
  paramsCounts,
  paramsCountsByCode
};
