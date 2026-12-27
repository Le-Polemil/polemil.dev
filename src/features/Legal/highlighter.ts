/*
 * Polémil highlights every `mark` of the page, in reading order, once it is
 * comfortably in sight. The strokes are drawn behind the text, in `ink`.
 * With reduced motion nothing runs: the marks have a plain yellow background.
 */

interface IOptions {
  /** The page, which holds the marks. Its parent scrolls. */
  sheet: HTMLElement
  /** Where the strokes go. */
  ink: HTMLElement
  him: HTMLElement
  /** The last words have been highlighted, or seen with reduced motion. */
  onEnd: () => void
}

type Point = { x: number; y: number }
type Box = Point & { w: number; h: number }
type Stroke = Box & { el: SVGSVGElement }
type Phrase = { mark: HTMLElement; strokes: Stroke[]; isDone: boolean }

/** The background of the page sweeps the screen first. */
const DELAY_MS = 500
/** A phrase is in sight above this part of the window. */
const SIGHT = 0.86
/** More phrases waiting than this, and he hurries. */
const MANY = 2
/** Between his name and the right edge of the page. */
const NAME_MARGIN = 8
const SVG = "http://www.w3.org/2000/svg"

const easeOut = (p: number) => 1 - (1 - p) ** 3
const easeInOut = (p: number) =>
  p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2

/** Marker ends are slanted and edges waver a little. Same `seed`, same stroke. */
function strokePath(w: number, h: number, end: number, seed: number) {
  let n = 0
  const random = () => {
    const value = Math.sin(seed * 91.7 + ++n * 47.3) * 43758.5
    return value - Math.floor(value)
  }
  const x = (from: number, to: number) => (from + random() * (to - from)).toFixed(1)
  const y = (part: number) => ((part + (random() - 0.5) * 0.14) * h).toFixed(1)
  const [top, middle, bottom] = [0.1, 0.52, 0.95]
  return [
    `M${x(0, end * 0.8)} ${y(top)}`,
    `C${w * 0.3} ${y(top)} ${w * 0.65} ${y(top)} ${x(w - end * 0.5, w)} ${y(top)}`,
    `L${x(w - end * 0.85, w - end * 0.35)} ${y(middle)}`,
    `L${x(w - end * 0.9, w)} ${y(bottom)}`,
    `C${w * 0.7} ${y(bottom)} ${w * 0.35} ${y(bottom)} ${x(0, end * 0.6)} ${y(bottom)}`,
    `L${x(end * 0.3, end * 0.8)} ${y(middle)}Z`,
  ].join("")
}

function reveal({ el }: Stroke, part: number) {
  // Past the end, so that the slanted end is not cut.
  const hidden = part >= 1 ? -5 : (1 - part) * 100
  el.style.clipPath = `inset(-20% ${hidden}% -20% -5%)`
}

/** Returns the function that stops it. */
export default function createHighlighter({
  sheet,
  ink,
  him,
  onEnd,
}: IOptions) {
  const marks = Array.from(sheet.querySelectorAll("mark"))

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(
      ([{ isIntersecting }]) => isIntersecting && onEnd()
    )
    observer.observe(marks[marks.length - 1])
    return () => observer.disconnect()
  }

  const scroller = sheet.parentElement!
  const phrases = marks.map(
    (mark): Phrase => ({ mark, strokes: [], isDone: false })
  )
  let isReady = false
  let isBusy = false
  let isStopped = false
  let speed = 1
  let frame = 0
  let at: Point = { x: 0, y: 0 }
  const name = him.querySelector("span")!
  let sheetWidth = 0
  let himWidth = 0

  const toBox = (rect: DOMRect): Box => {
    const origin = sheet.getBoundingClientRect()
    return {
      x: rect.left - origin.left,
      y: rect.top - origin.top,
      w: rect.width,
      h: rect.height,
    }
  }

  function move(to: Point) {
    at = to
    him.style.transform = `translate(${to.x}px, ${to.y}px)`
    // Near the right edge, his name slides under the arrow to stay in the page.
    const room = sheetWidth - NAME_MARGIN - to.x - himWidth
    name.style.transform = `translateX(${Math.min(0, room)}px)`
  }

  /** One stroke per line of text. */
  function measure() {
    sheetWidth = sheet.clientWidth
    himWidth = him.offsetWidth
    ink.replaceChildren()
    phrases.forEach((phrase, i) => {
      const range = document.createRange()
      range.selectNodeContents(phrase.mark)
      phrase.strokes = Array.from(range.getClientRects())
        .filter((rect) => rect.width > 1)
        .map((rect, line) => {
          const { x, y, w, h } = toBox(rect)
          const end = Math.min(9, h * 0.14)
          const box = { x: x - end, y, w: w + end * 2, h }
          const el = document.createElementNS(SVG, "svg")
          const path = document.createElementNS(SVG, "path")
          path.setAttribute("d", strokePath(box.w, h, end, i * 5 + line + 1))
          el.append(path)
          el.setAttribute("width", `${box.w}`)
          el.setAttribute("height", `${h}`)
          el.style.left = `${box.x}px`
          el.style.top = `${y}px`
          ink.append(el)
          const stroke = { ...box, el }
          reveal(stroke, phrase.isDone ? 1 : 0)
          return stroke
        })
    })
  }

  const getBottom = ({ strokes }: Phrase) => {
    const last = strokes[strokes.length - 1]
    return last ? last.y + last.h : 0
  }

  function finish(phrase: Phrase) {
    phrase.isDone = true
    phrase.strokes.forEach((stroke) => reveal(stroke, 1))
  }

  /** The next phrase to highlight. Those already scrolled past are just yellow. */
  function getNext() {
    const top = scroller.scrollTop - sheet.offsetTop
    const isAtEnd =
      scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4
    const limit = top + scroller.clientHeight * (isAtEnd ? 1 : SIGHT)
    const waiting = phrases.filter((phrase) => {
      if (!phrase.isDone && getBottom(phrase) < top) finish(phrase)
      return !phrase.isDone && getBottom(phrase) <= limit
    })
    if (waiting.length > MANY) speed = 1.8
    else if (!waiting.length) speed = 1
    return waiting[0]
  }

  function play(ms: number, step: (part: number) => void) {
    return new Promise<void>((resolve) => {
      let start: number | undefined
      const tick = (now: number) => {
        start ??= now
        const part = Math.min(1, ((now - start) * speed) / ms)
        step(part)
        if (part < 1) frame = requestAnimationFrame(tick)
        else resolve()
      }
      frame = requestAnimationFrame(tick)
    })
  }

  function go(to: Point, ms: number) {
    const from = at
    return play(ms, (part) => {
      const p = easeOut(part)
      move({
        x: from.x + (to.x - from.x) * p,
        y: from.y + (to.y - from.y) * p,
      })
    })
  }

  /** Beside the text on a wide screen, in the space under it on a phone. */
  function getRest({ mark, strokes }: Phrase): Point {
    const last = strokes[strokes.length - 1]
    const { offsetWidth, offsetHeight } = him
    const right = sheet.clientWidth - offsetWidth
    const isInTitle = !!mark.closest("h1")
    const text = toBox(mark.closest("h1, section")!.getBoundingClientRect())
    if (matchMedia("(min-width: 1024px)").matches)
      return { x: right - 48, y: isInTitle ? last.y + last.h : last.y }
    if (isInTitle)
      return { x: Math.min(last.x + last.w + 8, right - 8), y: last.y + last.h / 3 }
    return {
      x: right - 20,
      y: Math.min(text.y + text.h + 8, sheet.offsetHeight - offsetHeight - 4),
    }
  }

  async function highlight(phrase: Phrase) {
    const isBig = !!phrase.mark.closest("h1")
    for (const stroke of phrase.strokes) {
      // Left behind by a quick scroll.
      if (getBottom(phrase) < scroller.scrollTop - sheet.offsetTop) break
      const y = stroke.y + stroke.h * 0.55
      await go({ x: stroke.x, y }, 200)
      await play(Math.max(240, stroke.w / (isBig ? 1.6 : 1)), (part) => {
        const p = easeInOut(part)
        reveal(stroke, p)
        move({ x: stroke.x + stroke.w * p, y })
      })
    }
    finish(phrase)
  }

  async function look() {
    if (!isReady || isBusy || isStopped) return
    let phrase = getNext()
    if (!phrase) return
    isBusy = true
    while (phrase) {
      await highlight(phrase)
      const next = getNext()
      if (!next) await go(getRest(phrase), 300)
      phrase = next ?? getNext()
    }
    isBusy = false
    if (phrases.every(({ isDone }) => isDone)) onEnd()
  }

  /** After a change of size: a stroke under way starts again. */
  function restart() {
    if (!isReady) return
    // The promise under way never ends, and nothing else holds it.
    cancelAnimationFrame(frame)
    isBusy = false
    measure()
    const done = phrases.filter(({ isDone }) => isDone)
    if (done.length) move(getRest(done[done.length - 1]))
    look()
  }

  const observer = new ResizeObserver(restart)
  const timer = setTimeout(async () => {
    // The strokes are measured on the text.
    await document.fonts.ready
    if (isStopped) return
    measure()
    move({ x: -40, y: phrases[0].strokes[0]?.y ?? 0 })
    him.dataset.here = "true"
    isReady = true
    observer.observe(sheet)
    look()
  }, DELAY_MS)
  scroller.addEventListener("scroll", look, { passive: true })

  return () => {
    isStopped = true
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    observer.disconnect()
    scroller.removeEventListener("scroll", look)
    ink.replaceChildren()
    delete him.dataset.here
  }
}
