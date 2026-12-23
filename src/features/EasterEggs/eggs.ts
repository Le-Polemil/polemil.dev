import { type EggKey } from "@/content/types"

type Dog = "floki" | "second"
type Pose = "head" | "sit" | "run"

export interface Egg {
  key: EggKey
  dog: Dog
  pose: Pose
  /**
   * The dog comes out from behind the top edge of the element that has this
   * value in `data-egg`. Without it, or when the element is not on screen, it
   * comes out from the bottom of the window.
   */
  anchor?: string
}

/**
 * The hidden dogs. To add one: a line here, its texts in
 * content/easter-eggs.yml, its key in EggKey, and a call to `reveal(key)`
 * where the visitor does the right thing.
 */
export const EGGS: Egg[] = [
  { key: "ball", dog: "floki", pose: "run" },
  { key: "languages", dog: "second", pose: "head" },
  { key: "wheel", dog: "second", pose: "run" },
  { key: "steps", dog: "floki", pose: "sit", anchor: "steps" },
  { key: "cap", dog: "second", pose: "sit", anchor: "cap" },
  { key: "versions", dog: "floki", pose: "head", anchor: "versions" },
  { key: "bark", dog: "second", pose: "head", anchor: "bark" },
  { key: "lost", dog: "floki", pose: "sit", anchor: "lost" },
]

export const getPicture = ({ dog, pose }: Egg) =>
  `/images/dogs/${dog}-${pose}.svg`

/** The element is there twice when a menu repeats it: takes the visible one. */
export const findAnchor = (name?: string) =>
  name
    ? Array.from(
        document.querySelectorAll<HTMLElement>(`[data-egg="${name}"]`)
      ).find((element) => element.getClientRects().length > 0)
    : undefined
