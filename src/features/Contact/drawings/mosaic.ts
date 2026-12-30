/*
 * The big arrow of the Minitel, and what it turns into. Everything is made of
 * square cells, in a box of 420 x 320.
 */

const WIDTH = 420
const HEIGHT = 320

const SHAPES = {
  coffee: [
    "....#..#.....",
    ".....#..#....",
    "....#..#.....",
    ".............",
    ".#########...",
    ".###########.",
    ".#########.#.",
    ".#########.#.",
    ".##########..",
    "..#######....",
    ".###########.",
  ],
  ghost: [
    "....#####....",
    "..#########..",
    ".###########.",
    ".##..###..##.",
    ".##..###..##.",
    ".###########.",
    ".###########.",
    ".###########.",
    ".###########.",
    ".##.###.###..",
    ".#...#...#...",
  ],
  job: [
    ".............",
    "....#####....",
    "....#...#....",
    "#############",
    "#############",
    "######.######",
    "#####...#####",
    ".............",
    "#############",
    "#############",
    "#############",
  ],
  project: [
    ".........##..",
    "........####.",
    ".......#####.",
    "......#####..",
    ".....#####...",
    "....#####....",
    "...#####.....",
    "..#####......",
    ".#.###.......",
    ".##.#........",
    ".###.........",
  ],
  tick: [
    "..........##.",
    ".........###.",
    "........###..",
    ".......###...",
    ".##...###....",
    ".###.###.....",
    "..#####......",
    "...###.......",
    "....#........",
  ],
  phone: [
    ".###.....###.",
    "#############",
    "#############",
    "##..#####..##",
    "....#####....",
    "...#######...",
    "..###...###..",
    "..##..#..##..",
    "..###...###..",
    ".###########.",
    ".###########.",
  ],
  letter: [
    "#############",
    "##.........##",
    "#.##.....##.#",
    "#...##.##...#",
    "#.....#.....#",
    "#...........#",
    "#...........#",
    "#############",
  ],
  warning: [
    ".....###.....",
    ".....###.....",
    ".....###.....",
    ".....###.....",
    ".....###.....",
    ".....###.....",
    "......#......",
    ".............",
    ".....###.....",
    ".....###.....",
  ],
  heart: [
    "..###...###..",
    ".#####.#####.",
    "#############",
    "#############",
    "#############",
    ".###########.",
    "..#########..",
    "...#######...",
    "....#####....",
    ".....###.....",
    "......#......",
  ],
}

export type Shape = keyof typeof SHAPES

/** Side of a cell: the arrow needs smaller ones, to be seen turning. */
const SHAPE_CELL = 20
const ARROW_CELL = 16

/** The corners of the arrow, around the point as far from its three tips. */
const ARROW = [
  [-6.5, -8.5],
  [10.5, 0.5],
  [2.5, 2.5],
  [-0.5, 10.5],
]
/** Units of the arrow in a cell: it fills the box whatever its direction. */
const ARROW_SCALE = 1.42

/** The part of the box that everything stays in, as a `viewBox`. */
export const BOX = "-8 44 420 248"

type Cell = [column: number, row: number]

function isInArrow(x: number, y: number) {
  let isInside = false
  ARROW.forEach(([ax, ay], i) => {
    const [bx, by] = ARROW[(i + 3) % 4]
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) {
      isInside = !isInside
    }
  })
  return isInside
}

function getArrowCells(turn: number): Cell[] {
  const angle = (turn * Math.PI) / 180
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
  const columns = Math.floor(WIDTH / ARROW_CELL)
  const rows = HEIGHT / ARROW_CELL
  const cells: Cell[] = []
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const x = (column - (columns - 3) / 2) * ARROW_SCALE
      const y = (row - (rows - 1) / 2) * ARROW_SCALE
      if (isInArrow(x * cos + y * sin, y * cos - x * sin)) {
        cells.push([column, row])
      }
    }
  }
  return cells
}

const getShapeCells = (shape: Shape): Cell[] =>
  SHAPES[shape].flatMap((line, row) =>
    Array.from(line).flatMap((cell, column): Cell[] =>
      cell === "#" ? [[column, row]] : []
    )
  )

/** The cells to paint, and the same ones as a shadow. */
export function getMosaic(turn: number, shape?: Shape) {
  const cells = shape ? getShapeCells(shape) : getArrowCells(turn)
  const size = shape ? SHAPE_CELL : ARROW_CELL
  const left = shape ? (WIDTH - SHAPES[shape][0].length * size) / 2 : 2
  const top = shape ? (HEIGHT - SHAPES[shape].length * size) / 2 : 0
  const shadow = shape ? size / 2 : size

  const draw = (shift: number) =>
    cells
      .map(
        ([column, row]) =>
          `M${left + column * size + shift} ${top + row * size + shift}h${size}v${size}h-${size}z`
      )
      .join("")
  return { mosaic: draw(0), shade: draw(shadow) }
}
