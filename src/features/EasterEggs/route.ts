import { type Step } from "./eggs"

interface RouteStep extends Step {
  isStop?: boolean
}

/** The drawing of the walk that is closest to the first one of the stop. */
const BEFORE_STOP = 5
/** The drawing of the stop where the puddle appears. */
const SPILL = 5
/** Steps after the stop until the puddle fades. */
const DRYING = 24

/** Widths of the dog that these steps cover. */
export const getLength = (steps: Step[]) =>
  steps.reduce((total, { go }) => total + go, 0)

/**
 * All the steps of a dog that crosses the window, whose width is given in
 * widths of the dog. It stops once, a third of the way.
 */
export function getRoute(walk: Step[], stop: Step[], width: number) {
  const steps: RouteStep[] = []
  // From behind the left edge to behind the right one.
  let gone = 0
  let end = 0
  for (let i = 0; gone < width + 1; i++) {
    const step = walk[(i - end) % walk.length]
    steps.push(step)
    gone += step.go
    if (!end && step.frame === BEFORE_STOP && gone - 0.5 >= width / 3) {
      steps.push(...stop.map((still) => ({ ...still, isStop: true })))
      end = i + 1
    }
  }
  const spill = steps.findIndex(
    ({ isStop, frame }) => isStop && frame === SPILL
  )
  return { steps, puddle: { from: spill, to: end + stop.length + DRYING } }
}
