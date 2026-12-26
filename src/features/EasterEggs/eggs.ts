import { type EggKey } from "@/content/types"

type Pose = "head" | "sit" | "run"

export interface Step {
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
  /** Already there when it is revealed: something was hiding it. */
  isThere?: boolean
  /** Crosses the whole window with public/images/dogs/gallop.webp, 7 frames. */
  gallops?: boolean
  /**
   * Moves with public/images/dogs/<key>-loop.webp, square frames in a line:
   * how long each one stays, in milliseconds.
   */
  loop?: number[]
  /** Crosses the window on foot, with the frames of <key>-loop.webp. */
  walk?: Step[]
  /**
   * What it does once on its way, with the frames of <key>-rainbow.webp: see
   * route.ts.
   */
  stop?: Step[]
}

/** The eight drawings of a step, from the one numbered `first`. */
const walk = (first: number, count: number): Step[] =>
  Array.from({ length: count }, (_, i) => ({
    frame: (first + i) % 8,
    ms: 80,
    go: 0.075,
  }))

const stay = (frame: number, ms: number): Step => ({ frame, ms, go: 0 })

/**
 * The hidden dogs. To add one: a line here, its texts in
 * content/easter-eggs.yml, its key in EggKey, and a call to `reveal(key)`
 * where the visitor does the right thing. Its picture is a square of 480 px in
 * public/images/dogs, named after the key, with the dog at the bottom.
 */
export const EGGS: Egg[] = [
  { key: "ball", pose: "run", gallops: true },
  { key: "languages", pose: "head" },
  {
    key: "wheel",
    pose: "run",
    // Dizzy: she nearly falls forward, brakes and finds her balance.
    // The other drawings are where the walk leaves off.
    walk: [
      ...walk(2, 12),
      { frame: 8, ms: 170, go: 0.14 },
      ...walk(7, 7),
      stay(9, 240),
      stay(10, 200),
    ],
    // All that spinning: her cheeks swell, and out comes a rainbow.
    stop: [
      stay(0, 420),
      stay(1, 340),
      stay(2, 240),
      stay(1, 200),
      stay(2, 380),
      stay(3, 100),
      ...Array.from({ length: 12 }, (_, i) => stay(4 + (i % 2), 120)),
      stay(6, 600),
      stay(7, 900),
    ],
  },
  { key: "steps", pose: "sit", anchor: "steps", loop: Array(8).fill(100) },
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
  { key: "bark", pose: "head", anchor: "bark" },
  { key: "lost", pose: "sit", anchor: "lost" },
  {
    key: "letter",
    pose: "sit",
    anchor: "letter",
    loop: [500, 170, 170, 650, 650, 420, 170, 200],
  },
  // This one runs away from the photo of the home page, see Thief.tsx.
  { key: "photo", pose: "run" },
]

/** In the pictures of heads, the paws hang below the wall by this much. */
export const PAWS = 44 / 320

/** How many drawings there are in the line of a dog that walks. */
export const WALK_FRAMES = 11
export const RAINBOW_FRAMES = 8

/** Sitting on an edge, the front paws hang a little over it. */
export const SEAT = 0.05

export const getPicture = (key: EggKey) => `/images/dogs/${key}.webp`

/** For a picture that must be there as soon as it is needed. */
export const loadPicture = (
  name: "gallop" | "smoke" | "wheel-rainbow" | "puddle"
) => {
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
