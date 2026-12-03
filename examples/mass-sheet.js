import SVGPathCommander from '../src/main.js'

function sheet(d) {
  const area = SVGPathCommander.getPathArea(d)
  if (typeof SVGPathCommander.getPathCentroid !== 'function') return area + ' center missing'
  const c = SVGPathCommander.getPathCentroid(d)
  return area + ' ' + c.x + ',' + c.y
}

const tri = sheet('M0 0 L6 0 L0 4 Z')
const ell = sheet('M0 0 L6 0 L6 2 L2 2 L2 5 L0 5 Z')
const step = sheet('M0 0 L8 0 L8 1 L3 1 L3 4 L0 4 Z')
const arch = sheet('M0 0 C20 60 60 60 80 0 Z')
console.log('tri', tri)
console.log('ell', ell)
console.log('step', step)
console.log('arch', arch)
if ([tri, ell, step, arch].some((line) => line.includes('center missing'))) console.log('center missing')
