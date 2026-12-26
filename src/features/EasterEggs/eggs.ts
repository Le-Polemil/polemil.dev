import { type EggKey } from "@/content/types"

type Pose = "head" | "sit" | "run"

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
  /**
   * Crosses the window on foot: how far it goes when each frame of its loop
   * appears, in widths of the dog. Between two frames it does not move, or its
   * paws would slide on the ground.
   */
  steps?: number[]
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
    // Dizzy: she lurches, crosses her paws, nearly sits, steps back.
    loop: [
      130, 130, 110, 130, 170, 110, 200, 130, 120, 120, 140, 120, 110, 180, 140,
    ],
    steps: [
      0.03, 0, 0.12, 0.25, 0.03, 0.12, 0.06, 0.12, 0.04, 0, -0.06, 0.1, 0.02,
      0.07, 0.03,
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
