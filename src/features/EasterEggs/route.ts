import { type Egg, type Step } from "./eggs"

/** The drawing of the walk that is closest to the first one of the stop. */
const BEFORE_STOP = 5
/** The drawings of the rainbow where the puddle appears, and shrinks. */
const SPILL = 5
const DRY = 7

/** The drawing of the walk where the head is low. */
export const LOW_HEAD = 8
/** The drawing of the rainbow where it comes out. */
const OUT = 3

/** Widths of the dog that these steps cover. */
export const getLength = (steps: Step[]) =>
  steps.reduce((total, { go }) => total + go, 0)

/**
 * All the steps of a dog that comes in on foot, for a window whose width is
 * given in widths of the dog. From `loopFrom` on, they are played again.
 */
export function getRoute(
  { walk = [], stop = [], rest = [] }: Egg,
  width: number
) {
  const steps: Step[] = []
  // From behind the left edge until its middle is a third of the way.
  let gone = 0
  for (let i = 0; walk.length; i++) {
    const step = walk[i % walk.length]
    steps.push(step)
    gone += step.go
    if (step.frame === BEFORE_STOP && gone - 0.5 >= width / 3) break
  }
  steps.push(...stop)
  const find = (drawing: number) =>
    steps.findIndex(
      ({ line, frame }) => line === "rainbow" && frame === drawing
    )
  return {
    puddle: { from: find(SPILL), to: find(DRY) },
    /** Until this step, stars go around its head. */
    haloTo: find(OUT),
    loopFrom: steps.length,
    steps: [...steps, ...rest],
  }
}
