import { type EggKey } from "@/content/types"

type Pose = "head" | "sit" | "run"

interface Step {
  /** Which drawing of the line. */
  frame: number
  /** How long it stays, in milliseconds. */
  ms: number
  /** How far the dog goes meanwhile, in widths of the dog. */
  go: number
  /** How much it leans forward, in degrees. */
  lean: number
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
}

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
    // Dizzy: eight quick steps, she tips forward, brakes, goes back a little.
    walk: [
      { frame: 0, ms: 90, go: 0.1, lean: 0 },
      { frame: 1, ms: 90, go: 0.12, lean: 2 },
      { frame: 2, ms: 90, go: 0.12, lean: 3 },
      { frame: 3, ms: 90, go: 0.1, lean: 2 },
      { frame: 0, ms: 90, go: 0.1, lean: 0 },
      { frame: 1, ms: 90, go: 0.12, lean: -2 },
      { frame: 2, ms: 90, go: 0.12, lean: -3 },
      { frame: 3, ms: 90, go: 0.1, lean: 0 },
      { frame: 4, ms: 110, go: 0.16, lean: 5 },
      { frame: 1, ms: 90, go: 0.12, lean: 4 },
      { frame: 5, ms: 240, go: 0.02, lean: -5 },
      { frame: 6, ms: 190, go: -0.08, lean: -7 },
      { frame: 3, ms: 120, go: -0.03, lean: -2 },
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
export const WALK_FRAMES = 7

/** Sitting on an edge, the front paws hang a little over it. */
export const SEAT = 0.05

export const getPicture = (key: EggKey) => `/images/dogs/${key}.webp`

export const getLoop = (key: EggKey) => `/images/dogs/${key}-loop.webp`

/** For a picture that must be there as soon as it is needed. */
export const loadPicture = (name: "gallop" | "smoke") => {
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
