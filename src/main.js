import CSSMatrix from "../vendor/dommatrix.js";
import { arcTools } from "./math/arcTools.js";
import { bezierTools } from "./math/bezier.js";
import { cubicTools } from "./math/cubicTools.js";
import { lineTools } from "./math/lineTools.js";
import { quadTools } from "./math/quadTools.js";
import { polygonTools } from "./math/polygonTools.js";
import { distanceSquareRoot } from "./math/distanceSquareRoot.js";
import { midPoint } from "./math/midPoint.js";
import { rotateVector } from "./math/rotateVector.js";
import { roundTo } from "./math/roundTo.js";
import { defaultOptions } from "./options/options.js";
import { pathToAbsolute } from "./convert/pathToAbsolute.js";
import { pathToRelative } from "./convert/pathToRelative.js";
import { pathToCurve } from "./convert/pathToCurve.js";
import { pathToString } from "./convert/pathToString.js";
import { error } from "./util/error.js";
import { parsePathString } from "./parser/parsePathString.js";
import { finalizeSegment } from "./parser/finalizeSegment.js";
import { invalidPathValue } from "./parser/invalidPathValue.js";
import { isArcCommand } from "./parser/isArcCommand.js";
import { isDigit } from "./parser/isDigit.js";
import { isDigitStart } from "./parser/isDigitStart.js";
import { isMoveCommand } from "./parser/isMoveCommand.js";
import { isPathCommand } from "./parser/isPathCommand.js";
import { isSpace } from "./parser/isSpace.js";
import { paramsCounts } from "./parser/paramsCount.js";
import { paramsParser } from "./parser/paramsParser.js";
import { PathParser } from "./parser/pathParser.js";
import { scanFlag } from "./parser/scanFlag.js";
import { scanParam } from "./parser/scanParam.js";
import { scanSegment } from "./parser/scanSegment.js";
import { skipSpaces } from "./parser/skipSpaces.js";
import { getPathBBox } from "./util/getPathBBox.js";
import { getTotalLength } from "./util/getTotalLength.js";
import { getClosestPoint } from "./util/getClosestPoint.js";
import { getDrawDirection } from "./util/getDrawDirection.js";
import { getPathArea } from "./util/getPathArea.js";
import { getPointAtLength } from "./util/getPointAtLength.js";
import { getPropertiesAtLength } from "./util/getPropertiesAtLength.js";
import { getPropertiesAtPoint } from "./util/getPropertiesAtPoint.js";
import { getSegmentAtLength } from "./util/getSegmentAtLength.js";
import { getSegmentOfPoint } from "./util/getSegmentOfPoint.js";
import { isAbsoluteArray } from "./util/isAbsoluteArray.js";
import { isPolygonArray } from "./util/isPolygonArray.js";
import { isCurveArray } from "./util/isCurveArray.js";
import { isNormalizedArray } from "./util/isNormalizedArray.js";
import { isPathArray } from "./util/isPathArray.js";
import { isPointInStroke } from "./util/isPointInStroke.js";
import { isPointInPath } from "./util/isPointInPath.js";
import { isRelativeArray } from "./util/isRelativeArray.js";
import { isValidPath } from "./util/isValidPath.js";
import { samplePolygon } from "./morph/samplePolygon.js";
import { shapeParams } from "./util/shapeParams.js";
import { shapeToPath } from "./util/shapeToPath.js";
import { shapeToPathArray } from "./util/shapeToPathArray.js";
import { isMultiPath } from "./util/isMultiPath.js";
import { isPolylineArray } from "./util/isPolylineArray.js";
import { isClosedPath } from "./util/isClosedPath.js";
import { normalizePath } from "./process/normalizePath.js";
import { optimizePath } from "./process/optimizePath.js";
import { offsetPath } from "./process/offsetPath.js";
import { joinPath } from "./process/joinPath.js";
import { reversePath } from "./process/reversePath.js";
import { reverseSubPath } from "./process/reverseSubPath.js";
import { splitPath } from "./process/splitPath.js";
import { transformPath } from "./process/transformPath.js";
import { absolutizeSegment } from "./process/absolutizeSegment.js";
import { arcToCubic } from "./process/arcToCubic.js";
import { getSVGMatrix } from "./process/getSVGMatrix.js";
import { iterate } from "./process/iterate.js";
import { lineToCubic } from "./process/lineToCubic.js";
import { normalizeSegment } from "./process/normalizeSegment.js";
import { projection2d } from "./process/projection2d.js";
import { quadToCubic } from "./process/quadToCubic.js";
import { relativizeSegment } from "./process/relativizeSegment.js";
import { reverseCurve } from "./process/reverseCurve.js";
import { roundPath } from "./process/roundPath.js";
import { roundSegment } from "./process/roundSegment.js";
import { segmentToCubic } from "./process/segmentToCubic.js";
import { shortenSegment } from "./process/shortenSegment.js";
import { simplifyPath } from "./process/simplifyPath.js";
import { fixPath } from "./morph/fixPath.js";
import { splitCubicSegment } from "./morph/splitCubicSegment.js";
import { equalizeSegments } from "./morph/equalizeSegments.js";
import { equalizePaths } from "./morph/equalizePaths.js";
import { equalize } from "./morph/equalize.js";
import { resamplePath } from "./morph/resamplePath.js";
import { pathsIntersection } from "./intersect/pathIntersection.js";
import { boundingBoxIntersect } from "./intersect/boundingBoxIntersect.js";
import { isPointInsideBBox } from "./intersect/isPointInsideBBox.js";
import distanceEpsilon from "./util/distanceEpsilon.js";
const getFirstSubPath = (segments) => {
  let end = segments.length;
  for (let i = 1; i < segments.length; i++) {
    if (segments[i][0].toUpperCase() === "M") {
      end = i;
      break;
    }
  }
  return segments.slice(0, end);
};
class SVGPathCommander {
  /**
   * @constructor
   * @param pathValue the path string
   * @param config instance options
   */
  constructor(pathValue, config) {
    const instanceOptions = config || {};
    const undefPath = typeof pathValue === "undefined";
    if (undefPath || !pathValue.length) {
      throw TypeError(`${error}: "pathValue" is ${undefPath ? "undefined" : "empty"}`);
    }
    this.segments = parsePathString(pathValue);
    const { round: roundOption, origin: originOption } = instanceOptions;
    let round;
    if (Number.isInteger(roundOption) || roundOption === "off") {
      round = roundOption;
    } else {
      round = defaultOptions.round;
    }
    let origin = defaultOptions.origin;
    if (Array.isArray(originOption) && originOption.length >= 2) {
      const [originX, originY, originZ] = originOption.map(Number);
      origin = [
        !Number.isNaN(originX) ? originX : 0,
        !Number.isNaN(originY) ? originY : 0,
        !Number.isNaN(originZ) ? originZ : 0
      ];
    }
    this.round = round;
    this.origin = origin;
    return this;
  }
  /**
   * Returns the path bounding box, equivalent to native `path.getBBox()`.
   *
   * @public
   * @returns the pathBBox
   */
  get bbox() {
    return getPathBBox(this.segments);
  }
  /**
   * Returns the total path length, equivalent to native `path.getTotalLength()`.
   *
   * @public
   * @returns the path total length
   */
  get length() {
    return getTotalLength(this.segments);
  }
  /**
   * Returns the path bounding box, equivalent to native `path.getBBox()`.
   *
   * @public
   * @returns the pathBBox
   */
  getBBox() {
    return this.bbox;
  }
  /**
   * Returns the total path length, equivalent to native `path.getTotalLength()`.
   *
   * @public
   * @returns the path total length
   */
  getTotalLength() {
    return this.length;
  }
  /**
   * Returns an `{x,y}` point in the path stroke at a given length,
   * equivalent to the native `path.getPointAtLength()`.
   *
   * @public
   * @param length the length
   * @returns the requested point
   */
  getPointAtLength(length) {
    return getPointAtLength(this.segments, length);
  }
  /**
   * Returns the properties of the path at a given length: the segment, the
   * point at that length, the unit tangent vector, the unit normal vector
   * and the angle of the tangent in degrees.
   *
   * @example
   * ```ts
   * new SVGPathCommander('M0 0L100 0').getPropertiesAtLength(50)
   * // => { segment: ['L', 100, 0], index: 1, length: 100, lengthAtSegment: 0,
   * //      point: { x: 50, y: 0 }, tangent: { x: 1, y: 0 },
   * //      normal: { x: 0, y: 1 }, angle: 0 }
   * ```
   *
   * @public
   * @param length the length
   * @returns the requested properties
   */
  getPropertiesAtLength(length) {
    return getPropertiesAtLength(this.segments, length);
  }
  /**
   * Checks if a given point is inside the path.
   *
   * The path is flattened into polygons and the point is tested against them
   * with the fill rule of the path: the `nonzero` rule counts the windings
   * of the polygons around the point, the `evenodd` rule counts the
   * crossings of the polygons with a ray from the point. A point on the
   * boundary of the shape is inside of it.
   *
   * @example
   * ```ts
   * new SVGPathCommander('M0 0L100 0L100 100L0 100Z').isPointInPath({ x: 50, y: 50 })
   * // => true
   * ```
   *
   * @public
   * @param point the given `{x,y}` point
   * @param options the options of the test
   * @returns the query result
   */
  isPointInPath(point, options) {
    return isPointInPath(this.segments, point, options);
  }
  /**
   * Checks if a given point is in the stroke of the path.
   *
   * Without a width the point has to be on the path itself, within the
   * distance epsilon of it. With a width the stroke is the band around the
   * path: the point is in the stroke when it is at most half the width away
   * from the path.
   *
   * @example
   * ```ts
   * new SVGPathCommander('M0 0L100 0').isPointInStroke({ x: 50, y: 5 }, { width: 10 })
   * // => true
   * ```
   *
   * @public
   * @param point the given `{x,y}` point
   * @param options the options of the test
   * @returns the query result
   */
  isPointInStroke(point, options) {
    return isPointInStroke(this.segments, point, options);
  }
  /**
   * Convert path to absolute values.
   *
   * @example
   * ```ts
   * new SVGPathCommander('M10 10l80 80').toAbsolute().toString()
   * // => 'M10 10L90 90'
   * ```
   *
   * @returns this for chaining
   * @public
   */
  toAbsolute() {
    const { segments } = this;
    this.segments = pathToAbsolute(segments);
    return this;
  }
  /**
   * Convert path to relative values.
   *
   * @example
   * ```ts
   * new SVGPathCommander('M10 10L90 90').toRelative().toString()
   * // => 'M10 10l80 80'
   * ```
   *
   * @returns this for chaining
   * @public
   */
  toRelative() {
    const { segments } = this;
    this.segments = pathToRelative(segments);
    return this;
  }
  /**
   * Convert path to cubic-bezier values. In addition, un-necessary `Z`
   * segment is removed if previous segment extends to the `M` segment.
   *
   * @example
   * ```ts
   * new SVGPathCommander('M10 50q15 -25 30 0').toCurve().toString()
   * // => 'M10 50C20 33.3333 30 33.3333 40 50'
   * ```
   *
   * @returns this for chaining
   * @public
   */
  toCurve() {
    const { segments } = this;
    this.segments = pathToCurve(segments);
    return this;
  }
  /**
   * Reverse the order of the segments and their values.
   *
   * @example
   * ```ts
   * new SVGPathCommander('M0 0L100 0L100 100L0 100Z').reverse().toString()
   * // => 'M0 100L100 100L100 0L0 0Z'
   * ```
   *
   * @param onlySubpath - option to reverse all sub-paths except first
   * @returns this for chaining
   * @public
   */
  reverse(onlySubpath) {
    const { segments } = this;
    const split = splitPath(segments);
    const subPath = split.length > 1 ? split : false;
    let path = [];
    if (subPath) {
      const first = onlySubpath ? getFirstSubPath(segments) : reversePath(subPath[0]);
      const rest = subPath.slice(1).map((x) => reversePath(x));
      path = [first, ...rest].flat(1);
    } else {
      path = onlySubpath ? segments : reversePath(segments);
    }
    this.segments = path.slice(0);
    return this;
  }
  /**
   * Reverse the sub-path at a given index of the path.
   *
   * The other sub-paths are left untouched.
   *
   * @example
   * ```ts
   * new SVGPathCommander('M0 0L100 0ZM0 100L100 100').reverseSubPath(1).toString()
   * // => 'M0 0L100 0ZM100 100L0 100'
   * ```
   *
   * @param index - the zero-based index of the sub-path to reverse
   * @returns this for chaining
   * @public
   */
  reverseSubPath(index) {
    const { segments } = this;
    this.segments = reverseSubPath(segments, index);
    return this;
  }
  /**
   * Join another path to the path of the instance.
   *
   * The result holds two sub-paths and absolute values.
   *
   * @example
   * ```ts
   * new SVGPathCommander('M0 0L100 0').join('M0 100L100 100').toString()
   * // => 'M0 0L100 0M0 100L100 100'
   * ```
   *
   * @param path - the path string or `PathArray` to join
   * @returns this for chaining
   * @public
   */
  join(path) {
    const { segments } = this;
    this.segments = joinPath(segments, path);
    return this;
  }
  /**
   * Normalize path in 2 steps:
   * * convert `pathArray`(s) to absolute values
   * * convert shorthand notation to standard notation
   *
   * @example
   * ```ts
   * new SVGPathCommander('M10 90s20 -80 40 -80s20 80 40 80').normalize().toString()
   * // => 'M10 90C10 90 30 10 50 10C70 10 70 90 90 90'
   * ```
   *
   * @returns this for chaining
   * @public
   */
  normalize() {
    const { segments } = this;
    this.segments = normalizePath(segments);
    return this;
  }
  /**
   * Optimize `pathArray` values:
   * * convert segments to absolute and/or relative values
   * * select segments with shortest resulted string
   * * round values to the specified `decimals` option value
   *
   * @example
   * ```ts
   * new SVGPathCommander('M10 10L10 10L90 90').optimize().toString()
   * // => 'M10 10v0l80 80'
   * ```
   *
   * @returns this for chaining
   * @public
   */
  optimize() {
    const { segments } = this;
    const round = this.round === "off" ? 2 : this.round;
    this.segments = optimizePath(segments, round);
    return this;
  }
  /**
   * Simplify a path within a geometric tolerance.
   *
   * Straight-line runs are reduced with Douglas-Peucker. Curve runs are
   * fitted with cubic Béziers, while arcs and original curves are preserved
   * whenever fitting would not reduce the segment count.
   *
   * @example
   * ```ts
   * new SVGPathCommander('M0 0L10 0L20 0L30 0').simplify(1).toString()
   * // => 'M0 0L30 0'
   * ```
   *
   * @param options - the tolerance of the simplification, or the options
   * @returns this for chaining
   * @public
   */
  simplify(options) {
    const { segments } = this;
    this.segments = simplifyPath(segments, options);
    return this;
  }
  /**
   * Offset the path along its normals.
   *
   * The path is sampled along its length, every sample is shifted along the
   * normal of the path and the result is a path of straight lines. The
   * corners of the path are joined and the ends of an open path are capped.
   *
   * The `side` option is literal: the left side is the left normal of the
   * direction of travel, the same normal `getPropertiesAtLength()` returns.
   * The `both` side is the outline of the stroke, the band between the two
   * sides of the path.
   *
   * The offset is not cleaned up: an offset distance larger than the local
   * radius of curvature of the path produces a self-crossing curve.
   *
   * @example
   * ```ts
   * new SVGPathCommander('M0 0L100 0').offset(10).toString()
   * // => 'M0 10L100 10'
   * ```
   *
   * @param distance - the offset distance
   * @param options - the options of the offset
   * @returns this for chaining
   * @public
   */
  offset(distance, options) {
    const { segments } = this;
    this.segments = offsetPath(segments, distance, options);
    return this;
  }
  /**
   * Transform path using values from an `Object` defined as `transformObject`.
   *
   * @see TransformObject for a quick reference
   *
   * @param source a `transformObject` as described above
   * @returns this for chaining
   * @public
   */
  transform(source) {
    if (!source || typeof source !== "object" || typeof source === "object" && !["translate", "rotate", "skew", "scale"].some((x) => x in source)) {
      return this;
    }
    const {
      segments,
      origin: [cx, cy, cz]
    } = this;
    const transform = {};
    for (const [k, v] of Object.entries(source)) {
      if (k === "skew" && Array.isArray(v)) {
        transform[k] = v.map(Number);
      } else if ((k === "rotate" || k === "translate" || k === "origin" || k === "scale") && Array.isArray(v)) {
        transform[k] = v.map(Number);
      } else if (k !== "origin" && !Number.isNaN(Number(v))) {
        transform[k] = Number(v);
      }
    }
    const { origin } = transform;
    if (Array.isArray(origin) && origin.length >= 2) {
      const [originX, originY, originZ] = origin.map(Number);
      transform.origin = [
        !Number.isNaN(originX) ? originX : cx,
        !Number.isNaN(originY) ? originY : cy,
        // an explicit zero is a valid origin, only a missing one falls back
        originZ !== void 0 && !Number.isNaN(originZ) ? originZ : cz
      ];
    } else {
      transform.origin = [cx, cy, cz];
    }
    this.segments = transformPath(segments, transform);
    return this;
  }
  /**
   * Rotate path 180deg vertically.
   *
   * @example
   * ```ts
   * const path = new SVGPathCommander('M0 0L100 0L100 100L0 100Z')
   * path.flipX().toString()
   * ```
   *
   * @returns this for chaining
   * @public
   */
  flipX() {
    const { cx, cy } = this.bbox;
    this.transform({ rotate: [0, 180, 0], origin: [cx, cy, 0] });
    return this;
  }
  /**
   * Rotate path 180deg horizontally.
   *
   * @example
   * ```ts
   * const path = new SVGPathCommander('M0 0L100 0L100 100L0 100Z')
   * path.flipY().toString()
   * ```
   *
   * @returns this for chaining
   * @public
   */
  flipY() {
    const { cx, cy } = this.bbox;
    this.transform({ rotate: [180, 0, 0], origin: [cx, cy, 0] });
    return this;
  }
  /**
   * Export the current path to be used
   * for the `d` (description) attribute.
   *
   * @public
   * @returns the path string
   */
  toString() {
    return pathToString(this.segments, this.round);
  }
  /**
   * Remove the instance.
   *
   * @public
   * @returns void
   */
  dispose() {
    Object.keys(this).forEach((key) => delete this[key]);
  }
  /** The default instance options. */
  static options = defaultOptions;
  /**
   * The DOMMatrix shim used for transformations.
   */
  static CSSMatrix = CSSMatrix;
  /** The tools for elliptical arc computation. */
  static arcTools = arcTools;
  /** The tools for Bezier curve computation. */
  static bezierTools = bezierTools;
  /** The tools for cubic Bezier computation. */
  static cubicTools = cubicTools;
  /** The tools for line segment computation. */
  static lineTools = lineTools;
  /** The tools for polygon computation. */
  static polygonTools = polygonTools;
  /** The tools for quadratic Bezier computation. */
  static quadTools = quadTools;
  /** Parses a path string value or object and returns an array */
  static pathToAbsolute = pathToAbsolute;
  /** Parses a path string value or object and returns an array */
  static pathToRelative = pathToRelative;
  /** Parses a path string or PathArray and returns a new one */
  static pathToCurve = pathToCurve;
  /** Returns a valid `d` attribute string value created */
  static pathToString = pathToString;
  /** Returns the square root of the distance */
  static distanceSquareRoot = distanceSquareRoot;
  /** Returns the coordinates of a specified distance */
  static midPoint = midPoint;
  /** Returns an {x,y} vector rotated by a given */
  static rotateVector = rotateVector;
  /** Rounds a number to the specified number of decimal places. */
  static roundTo = roundTo;
  /** Parses a path string value and returns an array */
  static parsePathString = parsePathString;
  /** Breaks the parsing of a pathString once a segment is finalized. */
  static finalizeSegment = finalizeSegment;
  /** Error message prefix used when a path string cannot be parsed. */
  static invalidPathValue = invalidPathValue;
  /** Checks if the character is an A (arc-to) path command. */
  static isArcCommand = isArcCommand;
  /** Checks if a character is a digit. */
  static isDigit = isDigit;
  /** Checks if the character is or belongs to a number. */
  static isDigitStart = isDigitStart;
  /** Checks if the character is a MoveTo command. */
  static isMoveCommand = isMoveCommand;
  /** Checks if the character is a path command. */
  static isPathCommand = isPathCommand;
  /** Checks if the character is a space. */
  static isSpace = isSpace;
  /** The number of parameters for each path command. */
  static paramsCount = paramsCounts;
  /** Default parser parameters object used to track position state */
  static paramsParser = paramsParser;
  /** The `PathParser` is used by the `parsePathString` static method */
  static PathParser = PathParser;
  /** Validates an A (arc-to) specific path command value. */
  static scanFlag = scanFlag;
  /** Validates every character of the path string, */
  static scanParam = scanParam;
  /** Scans every character in the path string to determine */
  static scanSegment = scanSegment;
  /** Points the parser to the next character in the */
  static skipSpaces = skipSpaces;
  /** Small threshold value used for floating-point distance comparisons in path calculations. */
  static distanceEpsilon = distanceEpsilon;
  /** Checks a `PathArray` for an unnecessary `Z` segment */
  static fixPath = fixPath;
  /** Returns the point in path closest to a given point. */
  static getClosestPoint = getClosestPoint;
  /** Check if a path is drawn clockwise and returns true if so, */
  static getDrawDirection = getDrawDirection;
  /** Returns the area of a single cubic-bezier segment. */
  static getPathArea = getPathArea;
  /** Calculates the bounding box of a path. */
  static getPathBBox = getPathBBox;
  /** Returns [x,y] coordinates of a point at a given length along a path. */
  static getPointAtLength = getPointAtLength;
  /** Returns the segment, its index and length as well as */
  static getPropertiesAtLength = getPropertiesAtLength;
  /** Returns the point and segment in path closest to a given point as well as */
  static getPropertiesAtPoint = getPropertiesAtPoint;
  /** Returns the segment at a given length. */
  static getSegmentAtLength = getSegmentAtLength;
  /** Returns the path segment which contains a given point. */
  static getSegmentOfPoint = getSegmentOfPoint;
  /** Returns the total length of a path, equivalent to `shape.getTotalLength()`. */
  static getTotalLength = getTotalLength;
  /** Iterates an array to check if it's a `pathArray` */
  static isAbsoluteArray = isAbsoluteArray;
  /** Iterates an array to check if it's a `pathArray` */
  static isCurveArray = isCurveArray;
  /** Checks if a path is a polygon (only M, L, H, V, Z commands). */
  static isPolygonArray = isPolygonArray;
  /** Iterates an array to check if it's a `pathArray` */
  static isNormalizedArray = isNormalizedArray;
  /** Iterates an array to check if it's an actual `pathArray`. */
  static isPathArray = isPathArray;
  /** Checks if a given point is in the stroke of a path. */
  static isPointInStroke = isPointInStroke;
  /** Checks if a given point is inside a path. */
  static isPointInPath = isPointInPath;
  /** Iterates an array to check if it's a `pathArray` */
  static isRelativeArray = isRelativeArray;
  /** Parses a path string value to determine its validity */
  static isValidPath = isValidPath;
  /** Samples points from a path to form a polygon approximation. */
  static samplePolygon = samplePolygon;
  /** Supported shapes and their specific parameters. */
  static shapeParams = shapeParams;
  /** Returns a new `<path>` element created from attributes of a `<line>`, `<polyline>`, */
  static shapeToPath = shapeToPath;
  /** Returns a new PathArray from line attributes. */
  static shapeToPathArray = shapeToPathArray;
  /** Returns an absolute segment of a `PathArray` object. */
  static absolutizeSegment = absolutizeSegment;
  /** Converts A (arc-to) segments to C (cubic-bezier-to). */
  static arcToCubic = arcToCubic;
  /** Returns a transformation matrix to apply to `<path>` elements. */
  static getSVGMatrix = getSVGMatrix;
  /** Iterates over a `PathArray`, executing a callback for each segment. */
  static iterate = iterate;
  /** Converts an L (line-to) segment to C (cubic-bezier). */
  static lineToCubic = lineToCubic;
  /** Parses a path string or PathArray, then iterates the result for: */
  static normalizePath = normalizePath;
  /** Normalizes a single segment of a `pathArray` object. */
  static normalizeSegment = normalizeSegment;
  /** Offsets a path along its normals. */
  static offsetPath = offsetPath;
  /** Optimizes a PathArray: */
  static optimizePath = optimizePath;
  /** Transforms a specified point using a matrix, returning a new */
  static projection2d = projection2d;
  /** Converts a Q (quadratic-bezier) segment to C (cubic-bezier). */
  static quadToCubic = quadToCubic;
  /** Returns a relative segment of a `PathArray` object. */
  static relativizeSegment = relativizeSegment;
  /** Reverses all segments of a `pathArray` */
  static reverseCurve = reverseCurve;
  /** Reverses all segments of a PathArray and returns a new PathArray */
  static reversePath = reversePath;
  /** Reverses the sub-path at a given index of a path. */
  static reverseSubPath = reverseSubPath;
  /** Joins two paths into a single path with two sub-paths. */
  static joinPath = joinPath;
  /** Rounds the values of a `pathArray` instance to */
  static roundPath = roundPath;
  /** Rounds the numeric values of a path segment to the specified precision. */
  static roundSegment = roundSegment;
  /** Converts any segment to C (cubic-bezier). */
  static segmentToCubic = segmentToCubic;
  /** Shorten a single segment of a `pathArray` object. */
  static shortenSegment = shortenSegment;
  /** Simplifies straight-line runs and curve runs while preserving sub-paths and closures. */
  static simplifyPath = simplifyPath;
  /** Split a path string or PathArray into an array of sub-paths. */
  static splitPath = splitPath;
  /** Equalizes two paths for morphing (single/multi subpath). */
  static equalizePaths = equalizePaths;
  /** Equalizes two paths for morphing (single subpath only). */
  static equalizeSegments = equalizeSegments;
  /** Equalizes two paths for morphing, the recommended entry point. */
  static equalize = equalize;
  /** Resamples a path to a given number of points, spread evenly by length. */
  static resamplePath = resamplePath;
  /** Split a cubic Bézier into two cubics at parameter t [0–1]. */
  static splitCubicSegment = splitCubicSegment;
  /** Apply a 2D / 3D transformation to a PathArray. */
  static transformPath = transformPath;
  /** Checks if a point is inside a bounding box. */
  static isPointInsideBBox = isPointInsideBBox;
  /** Finds intersection points between two paths. */
  static pathsIntersection = pathsIntersection;
  /** Checks if two bounding boxes intersect. */
  static boundingBoxIntersect = boundingBoxIntersect;
  /** Determines if an SVG path contains multiple subpaths. */
  static isMultiPath = isMultiPath;
  /** Check if a PathArray is closed, which means its last segment is a Z. */
  static isClosedPath = isClosedPath;
  /** Checks if a path is a polyline (only M, L, H, V commands). */
  static isPolylineArray = isPolylineArray;
  /** The library version. */
  static version = "2.4.0";
}
var main_default = SVGPathCommander;
export {
  SVGPathCommander,
  main_default as default
};
