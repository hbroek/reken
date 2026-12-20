// An exported class, the way libraries such as d3 export theirs
export class Point {
  constructor(x, y) {
    this.x = x
    this.y = y
  }
  static origin() { return new Point(0, 0) }
  sum() { return this.x + this.y }
}
