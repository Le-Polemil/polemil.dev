/*
 * How Polémil, the cursor, appears: a balloon swells from nothing in a few
 * breaths, trembles, bursts, and the arrow springs out of it.
 */

/** The arrow of the cursors, in a 24 x 24 box. */
export const ARROW_PATH = "M3 2l17 9-8 2-3 8z"

/** Middle of the arrow. The balloon is around it, and the arrow grows from it. */
const X = 10
const Y = 10
/** Half width of the full balloon. */
const RADIUS = 27
const TURN = 2 * Math.PI

const BREATHS = [0, 170, 340]
const BREATH_MS = 200
const BURST_MS = 640
const END_MS = 1150
/** After the burst: the arrow is out, his name can show. */
const NAMED_MS = 960

/** Torn pieces: the angles between which each one was in the skin, uneven. */
const TEARS = [0.1, 0.75, 1.6, 2.1, 2.95, 3.5, 4.35, 4.9, 5.7, 0.1 + TURN]

const clamp = (value: number) => Math.min(1, Math.max(0, value))
const round = (value: number) => Math.round(value * 100) / 100

/** From 0 to 1, with a little too much before settling. */
const springy = (t: number) =>
  t <= 0 ? 0 : 1 - Math.exp(-6.5 * t) * Math.cos(11 * t)

/** An upright balloon, narrower at the bottom, with its knot. `sag` leans the bottom. */
function balloonPath(size: number, squash: number, sag: number) {
  const w = RADIUS * size * squash
  const h = (RADIUS * size) / squash
  const [top, bottom] = [Y - h * 1.02, Y + h * 1.24]
  const foot = X + sag
  const knot = 3.4 * Math.min(1, size * 1.4)
  return [
    `M${X} ${top}`,
    `C${X + w * 0.62} ${top} ${X + w} ${Y - h * 0.55} ${X + w} ${Y - h * 0.02}`,
    `C${X + w} ${Y + h * 0.56} ${foot + w * 0.34} ${bottom - h * 0.12} ${foot + knot * 0.4} ${bottom}`,
    `L${foot + knot} ${bottom + knot * 1.3}`,
    `Q${foot} ${bottom + knot * 0.8} ${foot - knot} ${bottom + knot * 1.3}`,
    `L${foot - knot * 0.4} ${bottom}`,
    `C${foot - w * 0.34} ${bottom - h * 0.12} ${X - w} ${Y + h * 0.56} ${X - w} ${Y - h * 0.02}`,
    `C${X - w} ${Y - h * 0.55} ${X - w * 0.62} ${top} ${X} ${top}Z`,
  ]
    .join("")
    .replace(/-?\d+\.\d+/g, (number) => `${round(+number)}`)
}

/** The light on the skin, at the top left. */
const shinePath = (size: number, squash: number) => {
  const at = (angle: number) =>
    `${round(X + Math.cos(angle) * RADIUS * size * squash * 0.7)} ${round(
      Y + (Math.sin(angle) * RADIUS * size * 0.72) / squash
    )}`
  const r = round(RADIUS * size * 0.72)
  return `M${at(3.35)}A${r} ${r} 0 0 1 ${at(4.15)}`
}

/** One piece of skin, drawn around its own middle: an arc outside, torn inside. */
const scraps = TEARS.slice(1).map((to, i) => {
  const from = TEARS[i]
  const middle = (from + to) / 2
  const [cx, cy] = [
    Math.cos(middle) * RADIUS * 0.8,
    Math.sin(middle) * RADIUS * 0.8,
  ]
  const at = (angle: number, share: number) =>
    `${round(Math.cos(angle) * RADIUS * share - cx)} ${round(
      Math.sin(angle) * RADIUS * share - cy
    )}`
  const depth = [0.38, 0.55, 0.3, 0.48][i % 4]
  return {
    angle: middle,
    path:
      `M${at(from, 1)}A${RADIUS} ${RADIUS} 0 0 1 ${at(to, 1)}` +
      `Q${at(to - 0.12, 0.8)} ${at(from + (to - from) * 0.68, depth + 0.22)}` +
      `L${at(from + (to - from) * 0.5, depth)}` +
      `Q${at(from + 0.1, 0.75)} ${at(from, 1)}Z`,
    reach: [46, 62, 40, 56, 68, 44, 60, 50, 66][i % 9],
    spin: [140, -210, 260, -120, 190, -260, 150, -180, 230][i % 9],
  }
})

/** The drawing at a given time, in milliseconds. */
export function getPop(ms: number) {
  const breaths = BREATHS.reduce(
    (size, start, i) =>
      size + [0.3, 0.32, 0.38][i] * springy((ms - start) / BREATH_MS),
    0
  )
  // Too full: it shakes faster than it grows.
  const strain = clamp((ms - 500) / (BURST_MS - 500))
  const size = breaths + strain * 0.1
  const squash =
    1 +
    0.06 * Math.sin(ms / 38) * (1 - strain) +
    0.05 * Math.sin(ms / 9) * strain

  const since = (ms - BURST_MS) / 1000
  const isBurst = since >= 0
  const fly = 1 - Math.exp(-9 * Math.max(0, since))

  return {
    isBurst,
    balloon: balloonPath(size, squash, Math.sin(ms / 60) * 2.5 * size),
    shine: shinePath(size, squash),
    /** Little lines of the bang: where they start and end, on their ray. */
    bang: isBurst && since < 0.17 ? [34 + since * 160, 47 + since * 110] : null,
    scraps: scraps.map(({ angle, reach, spin }) => ({
      x: X + Math.cos(angle) * (RADIUS * 0.8 + reach * fly),
      y:
        Y +
        Math.sin(angle) * (RADIUS * 0.8 + reach * fly) +
        190 * Math.max(0, since) ** 2,
      turn: spin * fly,
      // Rubber: it shrinks at once, then vanishes.
      scale: (1 - 0.45 * fly) * (1 - clamp((since - 0.16) / 0.3) ** 2),
    })),
    arrow: {
      scale: isBurst ? 0.35 + 0.65 * springy(since / 0.24 + 0.12) : 0,
      turn: isBurst ? -38 * Math.exp(-7 * since) * Math.cos(17 * since) : 0,
    },
  }
}

export const SCRAPS = scraps.map(({ path }) => path)
const RAYS = TEARS.slice(1).map((to) => to)

const getBangPath = ([from, to]: number[]) =>
  RAYS.map((angle) => {
    const at = (length: number) =>
      `${round(X + Math.cos(angle) * length)} ${round(Y + Math.sin(angle) * length)}`
    return `M${at(from)}L${at(to)}`
  }).join("")

/**
 * Plays it on an arrow already on the page. Resolves when his name can show, at
 * once for visitors who asked for fewer animations.
 */
export function popArrow(
  svg: SVGSVGElement,
  { onBreath, onBurst }: { onBreath?: () => void; onBurst?: () => void } = {}
): Promise<void> {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return Promise.resolve()
  }

  const arrow = svg.querySelector("path")!
  const color = getComputedStyle(arrow).fill
  const add = (attributes: Record<string, string>) => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path")
    path.style.cssText = `fill:${attributes.fill};stroke:${
      attributes.stroke ?? "none"
    };stroke-width:${attributes.width ?? 0};stroke-linecap:round`
    if (attributes.d) path.setAttribute("d", attributes.d)
    svg.append(path)
    return path
  }
  const balloon = add({ fill: color })
  const shine = add({ fill: "none", stroke: "#fafaf9", width: "3.2" })
  const bang = add({ fill: "none", stroke: color, width: "2.6" })
  const pieces = SCRAPS.map((d) => add({ fill: color, d }))
  const added = [balloon, shine, bang, ...pieces]
  svg.style.overflow = "visible"

  return new Promise((resolve) => {
    let start = 0
    let breaths = 0
    let wasBurst = false

    const draw = (now: number) => {
      start ||= now
      const ms = now - start
      const pop = getPop(ms)

      if (breaths < BREATHS.length && ms >= BREATHS[breaths]) {
        breaths++
        onBreath?.()
      }
      if (pop.isBurst && !wasBurst) {
        wasBurst = true
        onBurst?.()
        balloon.remove()
        shine.remove()
      }
      if (!pop.isBurst) {
        balloon.setAttribute("d", pop.balloon)
        shine.setAttribute("d", pop.shine)
      }
      bang.setAttribute("d", pop.bang ? getBangPath(pop.bang) : "")
      pieces.forEach((piece, i) => {
        const { x, y, turn, scale } = pop.scraps[i]
        piece.setAttribute(
          "transform",
          `translate(${x} ${y}) rotate(${turn}) scale(${pop.isBurst ? scale : 0})`
        )
      })
      arrow.setAttribute(
        "transform",
        `translate(${X} ${Y}) rotate(${pop.arrow.turn}) scale(${pop.arrow.scale}) translate(${-X} ${-Y})`
      )

      if (ms >= NAMED_MS) resolve()
      if (ms < END_MS && svg.isConnected) {
        requestAnimationFrame(draw)
        return
      }
      arrow.removeAttribute("transform")
      added.forEach((path) => path.remove())
      resolve()
    }
    requestAnimationFrame(draw)
  })
}
