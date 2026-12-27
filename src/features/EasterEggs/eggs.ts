import { type EggKey } from "@/content/types"

type Pose = "head" | "sit" | "run"

export interface Step {
  /** Its line of drawings, <key>-<line>.webp: see LINES. */
  line: keyof typeof LINES
  /** Which drawing of the line. */
  frame: number
  /** How long it stays, in milliseconds. */
  ms: number
  /** How far the dog goes meanwhile, in widths of the dog. */
  go: number
}

export interface Egg {
  key: EggKey
  pose: Pose
  /**
   * The dog comes out from behind the top edge of the element that has this
   * value in `data-egg`. Without it, or when the element is not on screen, it
   * comes out from the bottom of the window.
   */
  anchor?: string
  /**
   * Jumps onto its anchor: from behind the top edge of that element, down to its
   * bottom edge.
   */
  hops?: boolean
  /** Already there when it is revealed: something was hiding it. */
  isThere?: boolean
  /** Crosses the whole window with public/images/dogs/gallop.webp, 7 frames. */
  gallops?: boolean
  /**
   * Moves with public/images/dogs/<key>-loop.webp, square frames in a line:
   * how long each one stays, in milliseconds.
   */
  loop?: number[]
  /** Where `loop` starts again: what comes before is played only once. */
  loopFrom?: number
  /** The frame each time of `loop` shows, when they are not played in order. */
  frames?: number[]
  /**
   * Comes in on foot from the left and repeats this walk, until it reaches the
   * first third of the window. See route.ts.
   */
  walk?: Step[]
  /** What it does there. */
  stop?: Step[]
  /** Then this, again and again, until it is caught. */
  rest?: Step[]
}

/** The eight drawings of a step, from the one numbered `first`. */
const walk = (first: number, count: number): Step[] =>
  Array.from({ length: count }, (_, i) => ({
    line: "loop",
    frame: (first + i) % 8,
    ms: 80,
    go: 0.075,
  }))

const stay = (line: Step["line"], frame: number, ms: number): Step => ({
  line,
  frame,
  ms,
  go: 0,
})

/**
 * The hidden dogs. To add one: a line here, its texts in
 * content/easter-eggs.yml, its key in EggKey, and a call to `reveal(key)`
 * where the visitor does the right thing. Its picture is a square of 480 px in
 * public/images/dogs, named after the key, with the dog at the bottom.
 */
export const EGGS: Egg[] = [
  { key: "ball", pose: "run", gallops: true },
  {
    key: "legal",
    pose: "head",
    anchor: "legal",
    loop: [
      // She peeps out, meets the visitor's eyes, blushes and hides.
      ...[500, 300, 550, 500],
      ...[160, 90, 90, 750, 450, 1400, 800, 380, 900],
      // Then she stays hidden, and keeps watch.
      ...[1000, 750, 500, 800, 130, 750, 650, 480, 320, 1300, 700, 900],
    ],
    loopFrom: 13,
  },
  {
    key: "wheel",
    pose: "run",
    // Dizzy: she nearly falls forward, brakes and finds her balance.
    // The other drawings are where the walk leaves off.
    walk: [
      ...walk(2, 12),
      { line: "loop", frame: 8, ms: 170, go: 0.14 },
      ...walk(7, 7),
      stay("loop", 9, 240),
      stay("loop", 10, 200),
    ],
    // All that spinning: her cheeks swell, and out comes a rainbow.
    stop: [
      stay("rainbow", 0, 420),
      stay("rainbow", 1, 340),
      stay("rainbow", 2, 240),
      stay("rainbow", 1, 200),
      stay("rainbow", 2, 380),
      stay("rainbow", 3, 100),
      ...Array.from({ length: 12 }, (_, i) =>
        stay("rainbow", 4 + (i % 2), 120)
      ),
      stay("rainbow", 6, 600),
      stay("rainbow", 7, 900),
      // She shakes her head to come to her senses. It nearly works.
      stay("shake", 0, 420),
      // From one side to the other and back. Not drawing 4: its tongue flickers.
      ...[1, 2, 3, 2, 1, 2, 3, 2, 1].map((frame) => stay("shake", frame, 80)),
      stay("shake", 5, 750),
      stay("shake", 6, 1100),
      stay("shake", 7, 700),
      // She lies down.
      stay("rest", 0, 260),
      stay("rest", 1, 520),
      stay("rest", 2, 170),
      stay("rest", 3, 420),
    ],
    // She pants, her eyes still spinning.
    rest: [
      stay("rest", 4, 320),
      stay("rest", 5, 180),
      stay("rest", 6, 380),
      stay("rest", 7, 180),
    ],
  },
  { key: "hello", pose: "sit", anchor: "hello", loop: Array(8).fill(100) },
  {
    key: "cap",
    pose: "sit",
    isThere: true,
    anchor: "cap",
    loop: [900, 160, 500, 700, 800, 160, 240, 500],
  },
  {
    key: "versions",
    pose: "head",
    anchor: "versions",
    loop: [480, 190, 190, 580, 190, 190, 390, 190],
  },
  {
    key: "bark",
    pose: "head",
    anchor: "bark",
    // One short bark, then she wonders why she bothered. Her mouth goes
    // through 6 before and after 5, where it is wide open.
    frames: [0, 1, 2, 3, 6, 5, 6, 4, 8, 9, 10, 11],
    loop: [600, 140, 260, 70, 70, 190, 90, 100, 190, 330, 900, 700],
  },
  {
    key: "lost",
    pose: "sit",
    anchor: "lost",
    hops: true,
    // He looks one way, turns round, looks the other way, and gives up.
    loop: [700, 350, 200, 550, 200, 650, 260, 450, 650, 300, 900, 550],
  },
  {
    key: "letter",
    pose: "sit",
    anchor: "letter",
    loop: [500, 170, 170, 650, 650, 420, 170, 200],
  },
  // This one runs away from the photo of the home page, see Thief.tsx.
  { key: "photo", pose: "run" },
  // This one is only a reflection, see features/LostAndFound.
  { key: "mirror", pose: "sit" },
]

/** In the pictures of heads, the paws hang below the wall by this much. */
export const PAWS = 44 / 320

/** The lines of drawings of a dog that walks: how many there are in each. */
export const LINES = { loop: 11, rainbow: 8, shake: 8, rest: 8 }

/** Sitting on an edge, the front paws hang a little over it. */
export const SEAT = 0.05

export const getPicture = (key: EggKey) => `/images/dogs/${key}.webp`

/** For a picture that must be there as soon as it is needed. */
export const loadPicture = (name: string) => {
  const image = new Image()
  image.src = `/images/dogs/${name}.webp`
  return image.decode().catch(() => {})
}

/** Height of a dog in the window, which is also the width of its box. */
export const getSize = () =>
  Math.min(200, Math.max(120, window.innerHeight * 0.2))

/** Widths of the dog per second: faster, its paws would slide on the ground. */
export const GALLOP_SPEED = 2.4

/** The element is there twice when a menu repeats it: takes the visible one. */
export const findAnchor = (name?: string) =>
  name
    ? Array.from(
        document.querySelectorAll<HTMLElement>(`[data-egg="${name}"]`)
      ).find((element) => element.getClientRects().length > 0)
    : undefined
