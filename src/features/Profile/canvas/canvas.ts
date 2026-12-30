import { type Pages } from "@/content/types"
import {
  COLORS,
  contrast,
  CORAL,
  INDIGO,
  ink,
  INK,
  isDark,
  PAPER,
  SHEET,
} from "./colors"
import { confetti } from "./confetti"
import { el } from "./dom"
import { popArrow } from "@/lib/popArrow"
import { type Block, type CareerJob } from "./items"
import { BASE, getHeight, LAYOUTS, type Mode, type Place } from "./layouts"
import createPane, { type Pane } from "./shatter"
import { noise, tone } from "@/lib/sound"

/*
 * The home page: a CV to rearrange like a mockup, on a board made of blocks.
 * "He" is Polémil, a second cursor that keeps working on the page, answers what
 * the visitor does and puts back what can no longer be read.
 *
 * Everything moves outside React, up to 60 times a second. Positions are in
 * pixels of the page (1200 wide on a computer), `scale` turns them into pixels
 * of the screen. The rules: a block the visitor holds or has just placed is
 * theirs, and two blocks never stay on top of each other.
 */

type Point = [x: number, y: number]
/** Left, top, right, bottom. */
type Rect = [number, number, number, number]
type Timer = ReturnType<typeof setTimeout>

interface Item {
  d: Block
  e: ItemElement
  x: number
  y: number
  /** Font size: it sets the size of the whole block. */
  s: number
  /** Angle, in degrees. */
  r: number
  bg?: string
  fg?: string
  font: string
  /** Style of a colour being poured. */
  fill?: string | null
  /** Placed by the visitor. */
  free?: boolean
  /** Copy made by the visitor, linked to its original until it is changed. */
  dup?: boolean
  of?: Item | null
  /** Times he has put it back, and until when he leaves it alone. */
  back?: number
  stay?: number
  touched?: number
  scrub?: number
  /** Size the visitor asked him for. */
  granted?: number
  /** Written under its frame instead of its size. */
  note?: string
  going?: Timer
}
type ItemElement = HTMLElement & { it: Item }

type Look = Pick<Item, "x" | "y" | "s" | "r" | "bg" | "fg" | "font" | "of">
/** The page at one moment, to undo and rewind. */
interface Shot {
  w: number
  sheet: string | null
  l: Array<{ it: Item; html: string | null; was: Look }>
  /** Where he was. */
  at?: Point
}

interface Motion {
  x: number
  y: number
  t: number
  vx: number
  vy: number
}
interface Drag {
  it: Item
  h?: Shot
  v?: Motion
  job?: string
  slack: number
  dx: number
  dy: number
  moved: boolean
  /** The block was already selected. */
  again: boolean
  turn: boolean
  a: number
  size: boolean
  cx: number
  cy: number
  hx: boolean
  hy: boolean
  s0: number
  d0: number
  big: number
}
interface Caught {
  dx: number
  dy: number
  vx: number
  vy: number
  t: number
  far: number
  loose?: boolean
  hard?: boolean
}
/** The block he has in hand, and where he is taking it. */
interface Carried {
  it: Item
  to: Place
  at: number
}
type Asked =
  | { kind: "ask"; it: Item; what: string }
  | { kind: "caught"; it: Item; what: Shot }
  | { kind: "drop" | "delete" | "color" | "font" | "text"; it: Item }

type Lines = Pages["profile"]["said"]

interface Options {
  text: Pages["profile"]
  blocks: Block[]
  jobs: CareerJob[]
  /** The visitor has already sent a message: no need to insist. */
  hasWritten: () => boolean
  /** The dog of the photo, who runs off with him when it is deleted. */
  dog: {
    /** False once the visitor has caught him. */
    isIn: () => boolean
    /** Loads his pictures. */
    wake: () => Promise<unknown>
    /** Where he takes the cursor when he leaps out, and how long after. */
    bite: (from: DOMRect) => { x: number; y: number; ms: number }
    /** The photo was there, in the window. Resolves once he is caught or gone. */
    steal: (from: DOMRect) => Promise<void> | undefined
    /** The visitor wrote his name on the page: he comes and waves. */
    call: () => void
  }
  openContact: () => void
}

const IDLE_DRAG = {
  slack: 0,
  dx: 0,
  dy: 0,
  moved: false,
  again: false,
  turn: false,
  a: 0,
  size: false,
  cx: 0,
  cy: 0,
  hx: false,
  hy: false,
  s0: 0,
  d0: 0,
  big: 1,
}
/** The name of the dog, with or without its accent. */
const DOG = /fl[oó]ki|флоки/i
const FONTS = ["Archivo", "RubikBold", "Bukhari"]

const ARROW = (c: string) =>
  `<svg viewBox="0 0 24 24" width="24" height="24"><path d="M3 2l17 9-8 2-3 8z" style="fill:${c}" stroke="#fafaf9" stroke-width="1.5" stroke-linejoin="round"/></svg>`

export default function createCanvas(
  root: HTMLElement,
  { text: t_, blocks: ITEMS, jobs: JOBS, hasWritten, dog, openContact }: Options
) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches,
    touch = matchMedia("(pointer: coarse)").matches
  const { said: lines, tools: words, code: codeWords } = t_
  const stop = new AbortController(),
    on = <Type extends keyof WindowEventMap>(
      t: EventTarget,
      e: Type,
      f: (event: WindowEventMap[Type]) => void,
      o?: AddEventListenerOptions
    ) =>
      t.addEventListener(e, f as EventListener, { signal: stop.signal, ...o })
  const board = el("div", { className: "board" }),
    over = el("div", { className: "over" }),
    frame = el("div", { className: "frame", hidden: true })
  const size = el("i"),
    knob = el("b", {
      className: "turn",
      innerHTML:
        '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/></svg>',
    })
  frame.append(
    knob,
    ...["nw", "ne", "sw", "se"].map((c) => el("u", { className: c })),
    size
  )
  const his = el("div", { className: "frame his", hidden: true }),
    hisSize = el("i")
  his.append(
    ...["nw", "ne", "sw", "se"].map((c) => el("u", { className: c })),
    hisSize
  )
  const gx = el("div", { className: "gx", hidden: true }),
    gy = el("div", { className: "gy", hidden: true })
  const him = el(
      "div",
      { className: "cur", innerHTML: ARROW(CORAL) },
      el("span", { textContent: "Polémil" })
    ),
    said = el("p", { className: "said off" })
  him.append(said)
  him.style.setProperty("--c", CORAL)
  him.classList.add("unborn")
  const you = el(
    "div",
    { className: "cur you", innerHTML: ARROW("var(--c)"), hidden: true },
    el("span", { textContent: t_.you })
  )
  you.style.setProperty("--c", "#312e81")
  const pin = el("div", { className: "pin", hidden: true }),
    card = el("div", { className: "pc", hidden: true }),
    grip = el("div", { className: "grip", tabIndex: 0 })
  him.classList.add("pol")
  grip.role = "slider"
  grip.ariaLabel = words.width
  grip.ariaValueMin = "360"
  grip.ariaValueMax = "1200"
  over.append(gx, gy, his, frame, pin, him)
  const label = el("p", { className: "name-tag" }),
    hint = el("p", { className: "hint off" })
  hint.role = "status"
  board.append(label)
  root.append(board, grip, over, card, hint)

  let k = 1,
    tall: boolean | undefined,
    mode: Mode = "wide",
    F = 1,
    OX = 0,
    OY = 0,
    PW = 0,
    PH = 0,
    sizing: number | false = false,
    paused = false,
    owed = false,
    page = 0,
    dead = false
  let flooding: object | null = null,
    excuseOn: object | null = null,
    stopped = false,
    told = false,
    rest = 0,
    shiftedFrom = "",
    ringTimer: Timer | undefined,
    pinTimer: Timer | undefined
  let caught: Caught | null = null,
    flying: { it: Item } | null = null,
    alert: {
      it: Item
      at: number
      hot?: boolean
      /** The dog is about to take him away, or has: nothing else counts. */
      stolen?: boolean
    } | null = null,
    /** The deleted photo, which stays until the dog leaps out of it. */
    doomed: Item | null = null,
    sel: Item | null = null,
    drag: Drag | null = null,
    items: Item[] = [],
    history: Shot[] = []
  // The block an element belongs to.
  const itemOf = (t: EventTarget | null | undefined) =>
    (t as Element | null)?.closest<ItemElement>(".it")
  const wait = (s: number) =>
    new Promise<void>((r) => setTimeout(r, calm ? Math.min(60, s) : s))

  // ---------- items ----------
  let held: Item | null = null
  const home = (d: Block): Place => {
    const p = LAYOUTS[mode],
      [x, y, s] = p[page % p.length][d.id]
    return [OX + x * F, OY + y * F, s * F]
  }
  const put = (it: Item) => {
    it.e.style.cssText = `left:${it.x * k}px;top:${it.y * k}px;font-size:${it.s * k}px;--r:${it.r}deg;${it.fill || `color:${it.fg || "var(--ink)"};background:${it.bg || "none"}`};font-family:${it.font ? `${it.font}, RubikBold` : ""}`
    if (it === sel) outline()
    if (it === held) hold(it)
  }
  // Its size once settled: while it glides, the size on screen is still on its way.
  const box = (it: Item) => {
    const r = it.e,
      f = r.classList.contains("go")
        ? (it.s * k) / parseFloat(getComputedStyle(r).fontSize)
        : 1
    return { w: (r.offsetWidth / k) * f, h: (r.offsetHeight / k) * f }
  }
  function make(d: Block) {
    const [x, y, s] = home(d)
    const e = el("div", {
      className: `it ${d.look}`,
      tabIndex: 0,
    }) as unknown as ItemElement
    e.dataset.item = d.id
    e.role = d.file ? "link" : d.id === "contact" ? "button" : "group"
    e.ariaLabel = d.label
    if (d.image)
      e.append(el("img", { src: d.image, alt: d.label, draggable: false }))
    else e.innerHTML = d.html
    const it = {
      d,
      e,
      x,
      y,
      s,
      r: d.tilt || 0,
      bg: d.background,
      fg: d.color,
      font: "",
    }
    e.it = it
    board.append(e)
    put(it)
    return it
  }
  // Colour of the page itself. Bare texts change with it, so that they stay readable.
  let sheet: string | null = null,
    tinted = 0
  function dye(c: string | null) {
    if (sheet !== c) tinted = performance.now()
    sheet = c
    const dark = c && isDark(c)
    board.style.setProperty("--sheet", c || SHEET)
    board.style.setProperty("--ink", dark ? PAPER : INK)
    board.style.setProperty("--ink2", dark ? SHEET : "#312e81")
  }
  const text = (it: Item) => (it.d.image ? null : it.e.innerHTML)
  const copy = (): Shot => ({
    w: PW,
    sheet,
    l: items.map((it) => ({
      it,
      html: text(it),
      was: {
        x: it.x,
        y: it.y,
        s: it.s,
        r: it.r,
        bg: it.bg,
        fg: it.fg,
        font: it.font,
        of: it.of,
      },
    })),
  })
  const snap = (h = copy()) => {
    history.push(h)
    if (history.length > 60) history.shift()
  }
  function show({ w, l, sheet: c }: Shot, next?: Shot, t = 0) {
    // a saved page, or a point between two of them
    dye(c)
    if (w !== PW) widen(w, false)
    const keep = l.map((o) => o.it)
    for (const it of items) if (!keep.includes(it)) it.e.remove()
    items = keep
    l.forEach(({ it, html, was }) => {
      Object.assign(it, was)
      it.fill = null
      const n = next?.w === w && next.l.find((o) => o.it === it)?.was
      if (n)
        for (const p of ["x", "y", "s", "r"] as const)
          it[p] += (n[p] - it[p]) * t
      if (html !== null && html !== it.e.innerHTML) it.e.innerHTML = html
      if (!it.e.isConnected) board.append(it.e)
      it.e.classList.remove("wait", "up", "go")
      put(it)
    })
  }
  const restore = (h: Shot) => {
    flying = null
    doomed = null
    flooding = null
    board.style.background = ""
    show(h)
    pick(null)
  }
  function pick(it: Item | null) {
    if (it !== sel || !it) open(null)
    sel?.e.classList.remove("on")
    it?.e.classList.add("on")
    sel = it
    frame.hidden = !it
    bar.dataset.on = it ? "1" : ""
    if (it) outline()
    if (it && coding) open("code")
  }
  function around(box: HTMLElement, tag: HTMLElement, it: Item) {
    const b = it.e
    box.style.cssText = `left:${board.offsetLeft + b.offsetLeft}px;top:${board.offsetTop + b.offsetTop}px;width:${b.offsetWidth}px;height:${b.offsetHeight}px;transform:rotate(${it.r}deg)`
    tag.textContent =
      it.note ||
      `${Math.round(b.offsetWidth / k)} × ${Math.round(b.offsetHeight / k)}`
  }
  const outline = () => {
    if (!sel) return
    around(frame, size, sel)
    if (sel.d.id === "contact" && !sel.note && !drag)
      size.textContent = touch ? t_.again.touch : t_.again.mouse
    if (!drag?.turn)
      frame.classList.toggle("under", board.offsetTop + sel.y * k < 46)
  }
  const hold = (it: Item | null) => {
    held = it
    his.hidden = !it
    if (it) around(his, hisSize, it)
  }
  // items glide with a CSS transition, so the frames are measured again on every frame
  const follow = () => {
    if (dead) return
    if (sel) outline()
    if (circled) circleAt()
    if (held) around(his, hisSize, held)
    if (!said.classList.contains("off")) {
      // the bubble slides along the edges, always clear of the arrow and its name
      said.classList.toggle(
        "above",
        py > root.clientHeight - (tall ? 180 : 140) - said.offsetHeight
      )
      said.style.left = `${Math.max(10 - px, Math.min(19, root.clientWidth - said.offsetWidth - 10 - px))}px`
    }
    if (!card.hidden) dock()
    if (pinned) stick()
    record()
    requestAnimationFrame(follow)
  }
  requestAnimationFrame(follow)

  // ---------- tools ----------
  const bar = el("div", { className: "tools" })
  bar.role = "toolbar"
  bar.dataset.egg = "hello"
  bar.ariaLabel = words.label
  bar.dataset.on = ""
  const need = (f: (it: Item) => void) => () => {
    if (!sel) return
    snap()
    f(sel)
  }
  const paint = (it: Item, c: string) => {
    tinted = performance.now()
    if (it.bg) {
      it.bg = c
      it.fg = ink(c)
    } else it.fg = c
    put(it)
  }
  // WCAG contrast. Text needs 4.5 on its block (3 for the big bare texts), the button 3 on the page, and a block must stand out from the page.
  const sheetColor = () => sheet || SHEET
  const weak = (it: Item, c = it.bg || it.fg) => {
    // the contrast that fails, or nothing
    if (it.d.image || !c) return 0
    const onPage = contrast(c, sheetColor()),
      need = it.bg ? (it.d.look === "cta" ? 3 : 1.5) : 3
    if (onPage < need) return onPage
    const text = it.bg ? contrast(ink(c), c) : 9
    return text < 4.5 ? text : 0
  }
  const good = (it: Item) => COLORS.filter((c) => !weak(it, c))
  // Colour spreads from a point, in screen pixels, until the whole shape is covered.
  const reach = (w: number, h: number, x: number, y: number) =>
    Math.max(
      ...[
        [0, 0],
        [w, 0],
        [0, h],
        [w, h],
      ].map(([a, b]) => Math.hypot(a - x, b - y))
    )
  const spreads = (
    each: (progress: number) => boolean | void,
    end?: () => void
  ) => {
    const t0 = performance.now(),
      ms = calm ? 1 : 620,
      f = (n: number) => {
        if (dead) return
        const t = Math.max(0, Math.min(1, (n - t0) / ms))
        if (each(1 - (1 - t) ** 2.4) === false) return
        t < 1 ? requestAnimationFrame(f) : end?.()
      }
    requestAnimationFrame(f)
  }
  function pour(it: Item, c: string, at?: Point) {
    const W = it.e.offsetWidth,
      H = it.e.offsetHeight,
      bare = !it.bg,
      old = it.bg || it.fg || getComputedStyle(it.e).color,
      ink0 = it.fg
    let x = W / 2,
      y = H / 2
    if (at) {
      const b = it.e.getBoundingClientRect(),
        a = (-it.r * Math.PI) / 180,
        dx = at[0] - b.left - b.width / 2,
        dy = at[1] - b.top - b.height / 2
      x += dx * Math.cos(a) - dy * Math.sin(a)
      y += dx * Math.sin(a) + dy * Math.cos(a)
    }
    paint(it, c)
    const R = reach(W, H, x, y) + 2
    let mark: string | undefined
    spreads(
      (p) => {
        if (mark !== undefined && it.fill !== mark) return false // undone, or painted again
        const drop = `radial-gradient(circle at ${x}px ${y}px,${c} ${R * p}px,${old} ${R * p + 1.5}px)`
        it.fill = mark = bare
          ? `background:${drop};-webkit-background-clip:text;background-clip:text;color:transparent`
          : `background:${drop};color:${p > 0.45 ? it.fg : ink0 || INK}`
        put(it)
      },
      () => {
        it.fill = null
        put(it)
      }
    )
  }
  function flood(c: string, at?: Point) {
    const b = board.getBoundingClientRect(),
      [x, y] = at ? [at[0] - b.left, at[1] - b.top] : [b.width / 2, b.height],
      old = sheetColor(),
      R = reach(b.width, b.height, x, y) + 2,
      me = (flooding = {})
    dye(c)
    const now = ["--ink", "--ink2"].map((v) => board.style.getPropertyValue(v))
    dye(old === SHEET ? null : old)
    const was = ["--ink", "--ink2"].map((v) => board.style.getPropertyValue(v))
    dye(c)
    board.style.transition = "none"
    spreads(
      (p) => {
        if (flooding !== me) return false
        board.style.background = `radial-gradient(circle at ${x}px ${y}px,${c} ${R * p}px,${old} ${R * p + 1.5}px)`
        ;(p > 0.5 ? now : was).forEach((v, i) =>
          board.style.setProperty(["--ink", "--ink2"][i], v)
        )
      },
      () => {
        flooding = null
        board.style.background = ""
        requestAnimationFrame(() => {
          board.style.transition = ""
        })
      }
    )
  }
  // A colour given to an item, or to the page when there is none.
  function give(c: string, it: Item | null, at?: Point) {
    if (it?.d.image) {
      say(turn("notOnDog", lines.notOnDog))
      return
    }
    snap()
    tone(420, 640, 0.08, 0.08, "triangle")
    if (at) noise(0.3, 500, 0.1)
    if (!it) {
      flood(c, at)
      maybe("sheet", lines.sheet, 0.4)
      return
    }
    pour(it, c, at)
    spread(it)
    react("color", it)
  }
  // A dot can also be pulled out of the toolbar and dropped on a block or on the page.
  let aim: Item | "page" | null = null
  function dropper(b: HTMLButtonElement, c: string) {
    let from: Point | null = null,
      blob: (HTMLElement & { px?: number; py?: number }) | null = null,
      pulled = false
    const target = (e: PointerEvent) => {
      const all = document.elementsFromPoint(e.clientX, e.clientY)
      if (all.some((o) => o.closest(".tools,.pc"))) return null
      const i = all.find((o) => o.closest(".it"))
      return i ? itemOf(i)!.it : all.includes(board) ? "page" : null
    }
    const point = (t: Item | "page" | null) => {
      aim = t
      for (const o of items) o.e.classList.toggle("aim", o === t && !o.d.image)
      board.classList.toggle("aim", t === "page")
    }
    const end = () => {
      from = null
      point(null)
      if (blob) {
        const o = blob
        blob = null
        o.classList.add("gone")
        setTimeout(() => o.remove(), 200)
      }
    }
    b.onpointerdown = (e) => {
      from = [e.clientX, e.clientY]
      pulled = false
      b.setPointerCapture(e.pointerId)
    }
    b.onpointermove = (e) => {
      if (!from) return
      if (!blob) {
        if (Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 7) return
        pulled = true
        blob = el("div", { className: "blob" })
        blob.style.background = c
        root.append(blob, you)
        hint.classList.add("off")
      }
      const o = root.getBoundingClientRect(),
        dx = e.clientX - (blob.px ?? e.clientX),
        dy = e.clientY - (blob.py ?? e.clientY),
        v = Math.min(0.45, Math.hypot(dx, dy) / 60)
      blob.px = e.clientX
      blob.py = e.clientY
      blob.style.transform = `translate(${e.clientX - o.left}px,${e.clientY - o.top}px) rotate(${Math.atan2(dy, dx)}rad) scale(${1 + v},${1 - v * 0.6})`
      point(target(e))
    }
    b.onpointerup = (e) => {
      if (!blob) {
        from = null
        return
      }
      const t = target(e),
        at: Point = [e.clientX, e.clientY]
      end()
      if (t) give(c, t === "page" ? null : t, at)
    }
    b.onpointercancel = end
    b.onclick = () => {
      if (pulled) {
        pulled = false
        return
      }
      give(c, sel)
    }
  }
  // Copies stay linked: they follow their original until they are changed themselves.
  const copies = (it: Item) => items.filter((o) => o.of === it)
  function spread(it: Item) {
    if (it.of) {
      it.of = null
      say(turn("detached", lines.detached))
      return
    }
    copies(it).forEach((o, i) =>
      setTimeout(
        () => {
          if (o.of !== it) return
          Object.assign(o, { bg: it.bg, fg: it.fg, font: it.font })
          if (!it.d.image) o.e.innerHTML = it.e.innerHTML
          put(o)
          o.e.classList.remove("pop")
          void o.e.offsetWidth
          o.e.classList.add("pop")
          tone(420 + i * 90, 640 + i * 90, 0.07, 0.06, "triangle")
        },
        120 + i * 110
      )
    )
  }
  const group = (c: string, ...b: HTMLElement[]) =>
    b.map((e) => {
      e.classList.add(c)
      return e
    })
  for (const c of COLORS) {
    const b = el("button", { className: "sw" })
    dropper(b, c)
    b.style.background = c
    b.ariaLabel = `${words.color} ${words.colors[COLORS.indexOf(c)]}`
    bar.append(b)
  }
  const format = el("button", {
    onclick: () => {
      const m: Mode[] = ["wide", "mid", "tall"],
        n = m[(m.indexOf(mode) + 1) % 3]
      snap()
      const was = mode
      stretch(BASE[n][0]).then(() => onWidth(was))
    },
  })
  const slide = el("input", {
    type: "range",
    min: "0",
    step: ".01",
    oninput: () => {
      stopped = true
      seek(+slide.value)
    },
  })
  slide.ariaLabel = words.moment
  bar.append(
    ...group(
      "s",
      el(
        "button",
        {
          onclick: need((it) => {
            it.font = FONTS[(FONTS.indexOf(it.font || "Archivo") + 1) % 3]
            put(it)
            spread(it)
            react("font", it)
          }),
        },
        words.font
      ),
      el(
        "button",
        {
          onclick: () => {
            coding = !coding
            open(coding ? "code" : null)
          },
        },
        words.code
      ),
      el(
        "button",
        { onclick: () => open(card.dataset.kind === "ask" ? null : "ask") },
        words.ask
      ),
      el(
        "button",
        {
          onclick: need((it) => {
            const n = make(it.d)
            Object.assign(n, {
              x: it.x + 18,
              y: it.y + 18,
              s: it.s,
              bg: it.bg,
              fg: it.fg,
              font: it.font,
              r: it.r,
              of: it.of || it,
              dup: true,
            })
            if (!it.d.image) n.e.innerHTML = it.e.innerHTML
            items.push(n)
            put(n)
            pick(n)
            if (!told) {
              told = true
              say(turn("copy", lines.copy), 3600)
            }
          }),
        },
        words.duplicate
      ),
      el("button", { onclick: () => remove() }, words.remove)
    ),
    ...group(
      "n",
      format,
      el(
        "button",
        {
          onclick: () => {
            if (history.length) {
              restore(history.pop()!)
              tease("undo", lines.undo)
            }
          },
        },
        words.undo
      ),
      el("button", { onclick: () => rewind(true) }, words.rewind),
      el(
        "button",
        {
          onclick: () => {
            snap()
            tidy()
          },
        },
        words.tidy
      )
    ),
    ...group(
      "t",
      el("button", { onclick: () => replay() }, words.replay),
      slide,
      el("button", { onclick: () => rewind(false) }, words.resume)
    )
  )
  root.append(bar, you) // the visitor's pointer stays above the tools
  function takeOut(it: Item) {
    items.splice(items.indexOf(it), 1)
    it.e.remove()
    for (const o of copies(it)) o.of = null
    if (it === sel) pick(null)
  }
  function remove() {
    if (sel && sel === doomed) return
    need((it) => {
      if (it.d.image && !doomed && !alert?.stolen && dog.isIn())
        return void robbery(it)
      if (it.d.image) return void smash(it)
      takeOut(it)
      noise(0.08, 900, 0.25)
      react("delete", it)
    })()
  }
  function go(it: Item) {
    it.e.classList.add("go")
    clearTimeout(it.going)
    it.going = setTimeout(() => it.e.classList.remove("go"), 500)
  }
  function tidy() {
    flooding = null
    doomed = null
    board.style.background = ""
    for (const it of items) it.fill = null
    dye(null)
    for (const it of items.filter((o) => o.dup)) it.e.remove()
    items = items.filter((o) => !o.dup)
    for (const d of ITEMS)
      if (!items.some((o) => o.d === d)) items.push(make(d))
    for (const it of items) {
      const [x, y, s] = home(it.d)
      it.free = false
      go(it)
      Object.assign(it, {
        x,
        y,
        s,
        r: it.d.tilt || 0,
        bg: it.d.background,
        fg: it.d.color,
        font: "",
      })
      put(it)
    }
    pick(null)
  }

  // ---------- card beside the selected item: its code, or a request ----------
  let coding = false,
    fields: Array<[HTMLElement, () => string]> = []
  function open(kind: "code" | "ask" | null) {
    card.hidden = !kind
    card.dataset.kind = kind || ""
    fields = []
    if (!kind || !sel) {
      card.hidden = true
      return
    }
    const it = sel
    card.replaceChildren()
    if (kind === "ask") {
      const ask = (label: string, what: string) =>
        el(
          "button",
          {
            onclick: () => {
              asked = { kind: "ask", it, what }
              pinned = it
              pin.textContent = "1"
              pin.className = "pin"
              pin.hidden = false
              pick(null)
            },
          },
          label
        )
      card.append(
        el("p", {}, words.askTitle),
        ask(words.bigger, "big"),
        ask(words.otherColor, "color"),
        ask(words.front, "front"),
        ask(words.why, "why")
      )
      dock()
      return
    }
    const value = (get: () => string, act: (b: HTMLButtonElement) => void) => {
      const b = el("button", { type: "button" })
      fields.push([b, get])
      act(b)
      return b
    }
    const swap = (
      list: string[],
      get: () => string,
      set: (value: string) => void,
      name: (value: string) => string
    ) =>
      value(
        () => `"${name(get())}"`,
        (b) => {
          b.onclick = () => {
            snap()
            set(list[(list.indexOf(get()) + 1) % list.length])
            spread(it)
          }
        }
      )
    const num = (
      key: "x" | "y" | "s" | "r",
      step: number,
      min: number,
      max: number
    ) =>
      value(
        () => `{${Math.round(it[key] * 10) / 10}}`,
        (b) => {
          b.className = "num"
          let from: Point | null = null
          const set = (v: number) => {
            it[key] = Math.max(min, Math.min(max, v))
            it.free = true
            it.stay = 0
            it.touched = it.scrub = performance.now()
            put(it)
          }
          b.onpointerdown = (e) => {
            snap()
            from = [e.clientX, it[key]]
            b.setPointerCapture(e.pointerId)
          }
          b.onpointermove = (e) => {
            if (from) set(from[1] + (e.clientX - from[0]) * step)
          }
          b.onpointerup = b.onpointercancel = () => {
            from = null
          }
          b.onkeydown = (e) => {
            const d = {
              ArrowUp: 1,
              ArrowRight: 1,
              ArrowDown: -1,
              ArrowLeft: -1,
            }[e.key]
            if (d) {
              e.preventDefault()
              snap()
              set(it[key] + d * Math.max(1, step))
            }
          }
        }
      )
    const prop = (n: string, v: HTMLElement) => el("span", {}, `  ${n}=`, v)
    const n = copies(it).length
    if (it.of || n)
      card.append(
        el(
          "small",
          {},
          `// ${it.of ? codeWords.copy : codeWords.original.replace("{count}", `${n}`)}`
        )
      )
    card.append(el("span", {}, el("b", {}, `<${it.d.tag}`)))
    if (!it.d.image)
      card.append(
        prop(
          it.bg ? codeWords.background : codeWords.color,
          swap(
            COLORS,
            () => it.bg || it.fg || INK,
            (c) => paint(it, c),
            (c) => words.colors[COLORS.indexOf(c)]
          )
        ),
        prop(
          codeWords.font,
          swap(
            FONTS,
            () => it.font || "Archivo",
            (v) => {
              it.font = v
              put(it)
            },
            (v) => v.replace("Bold", "")
          )
        )
      )
    card.append(
      prop(codeWords.size, num("s", 0.15, 6, 160)),
      prop("x", num("x", 1, -200, 1300)),
      prop("y", num("y", 1, -100, 900)),
      prop("angle", num("r", 0.5, -180, 180)),
      el("span", {}, el("b", {}, "/>"))
    )
    dock()
  }
  function dock() {
    if (!sel) return
    for (const [b, get] of fields) {
      const v = get()
      if (b.textContent !== v) b.textContent = v
    }
    const W = root.clientWidth,
      w = card.offsetWidth,
      h = card.offsetHeight,
      a = sel.e.getBoundingClientRect(),
      o = root.getBoundingClientRect(),
      // Read on the screen: on a phone, the toolbar does not scroll with the page.
      bottom = bar.getBoundingClientRect().top - o.top
    if (card.matches(":active")) return // it stays under the finger while a number is being dragged
    if (W < 700) {
      card.style.transform = `translate(${(W - w) / 2}px,${a.top > innerHeight / 2 ? Math.max(50, 8 - o.top) : bottom - h - 8}px)`
      return
    }
    const right = a.right - o.left + 22,
      left = a.left - o.left - w - 22,
      x = right + w < W - 8 ? right : left > 8 ? left : W - w - 8
    card.style.transform = `translate(${x}px,${Math.max(8, Math.min(bottom - h - 8, a.top - o.top))}px)`
  }
  let pinned: Item | null = null
  const stick = () => {
    if (!pinned) return
    const b = pinned.e
    pin.style.transform = `translate(${board.offsetLeft + b.offsetLeft + b.offsetWidth - 14}px,${board.offsetTop + b.offsetTop - 18}px)`
  }

  // ---------- width of the page ----------
  function fit(w: number) {
    PW = w
    PH = getHeight(w)
    mode = w >= 960 ? "wide" : w >= 520 ? "mid" : "tall"
    const [bw, bh] = BASE[mode]
    F = Math.min(PW / bw, PH / bh)
    OX = (PW - bw * F) / 2
    OY = (PH - bh * F) / 2
    const W = root.clientWidth,
      H = root.clientHeight
    k = Math.min(
      (W - (tall ? 20 : 80)) / PW,
      (H - (tall ? 200 : 140)) / PH,
      sizing || 9
    )
    board.style.width = `${PW * k}px`
    board.style.height = `${PH * k}px`
    board.style.setProperty("--k", `${k}`)
    root.classList.toggle("tall", mode === "tall")
    label.textContent = `${t_.page}, ${Math.round(w)} px`
    format.textContent = words.formats[mode]
    format.ariaLabel = `${words.format} ${words.formats[mode]}`
    grip.ariaValueNow = `${Math.round(w)}`
    grip.ariaValueText = `${Math.round(w)} pixels, ${words.formats[mode]}`
    grip.style.transform = `translate(${board.offsetLeft + PW * k}px,${board.offsetTop + (PH * k) / 2}px)`
  }
  function widen(w: number, move = true) {
    const was = { mode, F, OX, OY, PW }
    fit(Math.max(360, Math.min(1200, w)))
    if (!move) return
    for (const it of items) {
      if (it.dup) {
        it.x *= PW / was.PW
        it.s *= F / was.F
      } else if (was.mode === mode) {
        it.x = OX + ((it.x - was.OX) / was.F) * F
        it.y = OY + ((it.y - was.OY) / was.F) * F
        it.s *= F / was.F
      } else {
        go(it)
        ;[it.x, it.y, it.s] = home(it.d)
        it.free = false
      }
      put(it)
    }
    if (was.mode !== mode) noise(0.05, 1500, 0.14)
  }
  // Pulls the edge from one width to another. `each` may return false to stop there.
  function stretch(to: number, ms = 900, each?: () => boolean) {
    const from = PW,
      t0 = performance.now()
    sizing = 9
    ms = calm ? 1 : ms
    return new Promise<boolean>((r) => {
      const f = (n: number) => {
        if (dead) return
        const t = Math.max(0, Math.min(1, (n - t0) / ms))
        widen(from + (to - from) * t * t * (3 - 2 * t))
        const ok = each?.() !== false
        if (t < 1 && ok) requestAnimationFrame(f)
        else {
          sizing = false
          r(ok)
        }
      }
      requestAnimationFrame(f)
    })
  }
  on(grip, "pointerdown", (e) => {
    e.stopPropagation()
    pick(null)
    snap()
    hint.classList.add("off")
    sizing = k
    owed = false
    grip.setPointerCapture(e.pointerId)
    grip.dataset.on = mode
  })
  on(grip, "pointermove", (e) => {
    if (!grip.dataset.on) return
    const b = board.getBoundingClientRect()
    widen((2 * (e.clientX - b.left - b.width / 2)) / k)
  })
  for (const t of ["pointerup", "pointercancel"] as const)
    on(grip, t, () => {
      if (!grip.dataset.on) return
      const was = grip.dataset.on
      delete grip.dataset.on
      sizing = false
      onWidth(was)
      rest = performance.now() + 1500
    })
  on(grip, "keydown", (e) => {
    const d = {
      ArrowLeft: -40,
      ArrowDown: -40,
      ArrowRight: 40,
      ArrowUp: 40,
      Home: -9999,
      End: 9999,
    }[e.key]
    if (d) {
      e.preventDefault()
      e.stopPropagation()
      snap()
      widen(PW + d)
    }
  })

  // ---------- going back in time ----------
  let drawn = false,
    tape: Shot[] = [],
    taped = 0,
    mark = ""
  function record() {
    const now = performance.now()
    if (paused || now - taped < 160 || !drawn) return
    taped = now
    const c = copy(),
      m = [
        c.w,
        sheet,
        ...c.l.map((o) => Object.values(o.was).slice(0, 7).join() + o.html),
      ].join("|")
    if (m === mark) return
    mark = m
    c.at = [(px - board.offsetLeft) / k, (py - board.offsetTop) / k]
    tape.push(c)
    if (tape.length > 1200) tape = tape.filter((_, i) => i > 600 || i % 2 === 0) // the oldest part gets coarser
  }
  function seek(v: number) {
    const i = Math.min(tape.length - 1, Math.floor(v)),
      a = tape[i],
      b = tape[i + 1] || a,
      t = v - i
    show(a, b, t)
    px = board.offsetLeft + (a.at![0] + (b.at![0] - a.at![0]) * t) * k
    py = board.offsetTop + (a.at![1] + (b.at![1] - a.at![1]) * t) * k
    him.style.transform = `translate(${px}px,${py}px)`
  }
  function rewind(yes: boolean) {
    if (yes === paused || !tape.length) return
    stopped = true
    root.classList.toggle("past", yes)
    if (yes) {
      pick(null)
      snap()
      paused = true
      flying = null
      doomed = null
      hold(null)
      said.classList.add("off")
      slide.max = `${tape.length - 1}`
      slide.value = slide.max
      hint.textContent = t_.hint.rewind
      hint.classList.remove("off")
      slide.focus()
      return
    }
    tape.length = Math.ceil(+slide.value) + 1
    paused = false
    mark = ""
    hint.classList.add("off")
    for (const it of items) {
      it.free = false
      it.touched = performance.now()
    }
    rest = performance.now() + 3500
    say(turn("resume", lines.resume))
  }
  function replay() {
    stopped = false
    let v = +slide.value >= tape.length - 1.01 ? 0 : +slide.value,
      was = performance.now()
    const speed =
      (tape.length - 1) / Math.min(9000, Math.max(2500, tape.length * 40))
    const f = (n: number) => {
      if (dead || stopped || !paused) return
      v = Math.min(tape.length - 1, v + (n - was) * speed)
      was = n
      slide.value = `${v}`
      seek(v)
      if (v < tape.length - 1) requestAnimationFrame(f)
    }
    requestAnimationFrame(f)
  }

  // ---------- pointer ----------
  const at = (e: PointerEvent): Point => {
    const r = board.getBoundingClientRect()
    return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]
  }
  on(root, "pointerdown", (e) => {
    if ((e.target as Element).closest(".tools,.pc") || paused) return
    if ((e.target as Element).closest(".pol")) {
      const b = root.getBoundingClientRect()
      caught = {
        dx: e.clientX - b.left - px,
        dy: e.clientY - b.top - py,
        vx: 0,
        vy: 0,
        t: e.timeStamp,
        far: 0,
      }
      hold(null)
      said.classList.add("off")
      him.classList.add("caught")
      root.setPointerCapture(e.pointerId)
      return
    }
    const turn = (e.target as Element).closest(".turn"),
      seg =
        !turn &&
        (
          document.elementsFromPoint(e.clientX, e.clientY) as HTMLElement[]
        ).find((o) => o.dataset.job && o.closest(".it")),
      h = !seg && (e.target as Element).closest("u"),
      t = itemOf(seg || e.target)
    if (t?.isContentEditable) return
    ;(document.activeElement as HTMLElement | null)?.blur?.()
    const [x, y] = at(e)
    if (turn && sel) {
      snap()
      const q = box(sel),
        cx = sel.x + q.w / 2,
        cy = sel.y + q.h / 2
      drag = {
        ...IDLE_DRAG,
        it: sel,
        turn: true,
        cx,
        cy,
        a: (Math.atan2(y - cy, x - cx) * 180) / Math.PI - sel.r,
      }
    } else if (h && sel) {
      snap()
      const q = box(sel)
      drag = {
        ...IDLE_DRAG,
        it: sel,
        size: true,
        cx: sel.x + (h.className.includes("w") ? q.w : 0),
        cy: sel.y + (h.className.includes("n") ? q.h : 0),
        hx: h.className.includes("w"),
        hy: h.className.includes("n"),
        s0: sel.s,
        d0: 0,
      }
      drag.d0 = Math.hypot(x - drag.cx, y - drag.cy)
    } else if (t) {
      const again = t.it === sel
      if (!again) pick(seg ? null : t.it)
      drag = {
        ...IDLE_DRAG,
        again,
        it: t.it,
        dx: x - t.it.x,
        dy: y - t.it.y,
        moved: false,
        h: copy(),
        job: seg ? seg.dataset.job : undefined,
        slack: e.pointerType === "mouse" ? 4 : 10,
      }
      if (!seg) board.append(t)
    } else return pick(null)
    hint.classList.add("off")
    root.setPointerCapture(e.pointerId)
  })
  on(root, "pointermove", (e) => {
    if (e.pointerType === "mouse") {
      const r = root.getBoundingClientRect()
      you.hidden = false
      you.classList.toggle(
        "bare",
        !!(e.target as Element).closest(".tools,.pc,.grip")
      )
      you.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`
    }
    if (caught && !caught.loose) {
      const b = root.getBoundingClientRect(),
        x = e.clientX - b.left - caught.dx,
        y = e.clientY - b.top - caught.dy,
        dt = Math.max(1, e.timeStamp - caught.t)
      caught.vx = caught.vx * 0.6 + ((x - px) / dt) * 0.4
      caught.vy = caught.vy * 0.6 + ((y - py) / dt) * 0.4
      caught.t = e.timeStamp
      caught.far += Math.hypot(x - px, y - py)
      px = x
      py = y
      him.style.transform = `translate(${px}px,${py}px)`
      return
    }
    if (!drag) return
    const [x, y] = at(e),
      it = drag.it,
      was = drag.v || {
        x: e.clientX,
        y: e.clientY,
        t: e.timeStamp,
        vx: 0,
        vy: 0,
      },
      dt = e.timeStamp - was.t
    drag.v =
      dt > 0
        ? {
            x: e.clientX,
            y: e.clientY,
            t: e.timeStamp,
            vx: was.vx * 0.5 + ((e.clientX - was.x) / dt) * 0.5,
            vy: was.vy * 0.5 + ((e.clientY - was.y) / dt) * 0.5,
          }
        : was
    if (drag.turn) {
      // sticks to the horizontal, and to every 15 degrees with Shift
      let a = (Math.atan2(y - drag.cy, x - drag.cx) * 180) / Math.PI - drag.a
      a = ((((a + 180) % 360) + 360) % 360) - 180
      if (e.shiftKey) a = Math.round(a / 15) * 15
      else if (Math.abs(a) < 3) a = 0
      it.r = a
      it.note = `${Math.round(a)}°`
      put(it)
      return
    }
    if (drag.size) {
      const s = Math.max(
        0.25,
        Math.min(6, Math.hypot(x - drag.cx, y - drag.cy) / drag.d0)
      )
      it.s = drag.s0 * s
      put(it)
      const q = box(it)
      it.x = drag.hx ? drag.cx - q.w : drag.cx
      it.y = drag.hy ? drag.cy - q.h : drag.cy
      put(it)
      drag.big = s
      return
    }
    if (!drag.moved) {
      if (Math.hypot(x - drag.dx - it.x, y - drag.dy - it.y) < drag.slack / k)
        return
      drag.moved = true
      if (it !== sel) pick(it)
      relax()
      snap(drag.h)
      it.e.classList.add("up")
    }
    it.x = x - drag.dx
    it.y = y - drag.dy
    const q = box(it)
    let a: number | null = null,
      b: number | null = null
    const lim = 6 / k
    const xs = [PW / 2],
      ys = [PH / 2]
    for (const o of items)
      if (o !== it) {
        const r = box(o)
        xs.push(o.x, o.x + r.w / 2, o.x + r.w)
        ys.push(o.y, o.y + r.h / 2, o.y + r.h)
      }
    for (const g of xs)
      for (const o of [0, q.w / 2, q.w])
        if (a === null && Math.abs(it.x + o - g) < lim) {
          it.x = g - o
          a = g
        }
    for (const g of ys)
      for (const o of [0, q.h / 2, q.h])
        if (b === null && Math.abs(it.y + o - g) < lim) {
          it.y = g - o
          b = g
        }
    gx.hidden = a === null
    gy.hidden = b === null
    gx.style.left = `${board.offsetLeft + (a ?? 0) * k}px`
    gy.style.top = `${board.offsetTop + (b ?? 0) * k}px`
    put(it)
  })
  let seen = 0 // last sign of the visitor: what they selected stays theirs meanwhile
  for (const t of ["pointermove", "pointerdown"] as const)
    on(root, t, () => {
      seen = performance.now()
    })
  function letGo(e: PointerEvent) {
    // he flies off, bounces on the edges, or gets to work on the item he was dropped on
    const c = caught!
    c.loose = true
    let was = performance.now()
    if (e.timeStamp - c.t > 90) c.vx = c.vy = 0
    const end = () => {
      caught = null
      him.classList.remove("caught")
      const [x, y] = [(px - board.offsetLeft) / k, (py - board.offsetTop) / k]
      const it = items.findLast((o) => {
        const a = rect(o)
        return x > a[0] && x < a[2] && y > a[1] && y < a[3]
      })
      if (c.far > 20 && !c.hard && it) asked = { kind: "drop", it }
      else
        say(
          c.far < 20
            ? turn("called", lines.called)
            : turn("thrown", lines.thrown)
        )
    }
    c.hard = Math.hypot(c.vx, c.vy) > 0.5
    const f = (n: number) => {
      if (dead) return
      const dt = Math.min(32, n - was)
      was = n
      px += c.vx * dt
      py += c.vy * dt
      const W = root.clientWidth - 60,
        H = root.clientHeight - 50
      if (px < 4 || px > W) {
        px = Math.max(4, Math.min(W, px))
        c.vx *= -0.8
        tone(240, 130, 0.08, 0.1, "triangle")
      }
      if (py < 4 || py > H) {
        py = Math.max(4, Math.min(H, py))
        c.vy *= -0.8
        tone(240, 130, 0.08, 0.1, "triangle")
      }
      c.vx *= 0.965 ** (dt / 16)
      c.vy *= 0.965 ** (dt / 16)
      him.style.transform = `translate(${px}px,${py}px)`
      c.hard && !calm && Math.hypot(c.vx, c.vy) > 0.06
        ? requestAnimationFrame(f)
        : end()
    }
    requestAnimationFrame(f)
  }
  // An item thrown off the page: it flies on, he runs and catches it before it lands.
  function hurl(it: Item, v: Motion | undefined, h: Shot, now: number) {
    if (calm || !v || now - v.t > 80 || Math.hypot(v.vx, v.vy) < 0.7)
      return false
    const q = box(it),
      x0 = it.x,
      y0 = it.y,
      hw = q.w / 2,
      hh = q.h / 2,
      ex = x0 + (v.vx * 420) / k,
      ey = y0 + (v.vy * 420) / k
    if (ex + hw > 0 && ex + hw < PW && ey + hh > 0 && ey + hh < PH) return false
    // it stays on the screen, or nobody would see the catch
    const L = -board.offsetLeft / k,
      T = -board.offsetTop / k,
      R = L + root.clientWidth / k,
      B = T + root.clientHeight / k
    const x1 = Math.max(L + 30 / k, Math.min(R - 70 / k, ex + hw)) - hw,
      y1 = Math.max(T + 30 / k, Math.min(B - 90 / k, ey + hh)) - hh
    it.free = true
    it.stay = 0
    const me = (flying = { it }),
      r0 = it.r,
      spin = Math.sign(v.vx || 1) * 26,
      hx = px,
      hy = py,
      t0 = performance.now(),
      ms = 950,
      grab = 0.78
    pick(null)
    hold(null)
    said.classList.add("off")
    it.e.classList.add("up")
    him.classList.add("rush")
    noise(0.25, 700, 0.16)
    const f = (n: number) => {
      if (dead) return
      if (flying !== me || drag?.it === it) {
        if (flying === me) flying = null
        him.classList.remove("rush")
        it.r = r0
        return
      }
      const t = Math.min(1, Math.max(0, (n - t0) / ms)),
        o = 1 - (1 - t) ** 2,
        u = Math.min(1, Math.max(0, (t - 0.1) / (grab - 0.1)))
      it.x = x0 + (x1 - x0) * o
      it.y = y0 + (y1 - y0) * o - (Math.sin(t * Math.PI) * 46) / k
      it.r = r0 + Math.sin(t * Math.PI) * spin
      put(it)
      const mx = board.offsetLeft + (it.x + hw) * k,
        my = board.offsetTop + (it.y + hh) * k,
        e = u * u * (3 - 2 * u)
      px = hx + (mx - hx) * e
      py = hy + (my - hy) * e
      him.style.transform = `translate(${px}px,${py}px)`
      if (u === 1 && held !== it) {
        hold(it)
        tone(520, 880, 0.09, 0.12, "triangle")
      }
      if (t < 1) return requestAnimationFrame(f)
      flying = null
      him.classList.remove("rush")
      it.r = r0
      put(it)
      asked = { kind: "caught", it, what: h }
      say(
        it.d.image
          ? turn("catchDog", lines.catchDog)
          : turn("catch", lines.catch)
      )
    }
    requestAnimationFrame(f)
    return true
  }
  // On the contact button, the first click selects and the second opens the Contact page.
  const release = (e: PointerEvent) => {
    if (caught && !caught.loose) return letGo(e)
    if (!drag) return
    const { job, v, h } = drag
    const { it, moved, size: sz, big, turn: turned, again } = drag
    // On a phone, the browser took the gesture to scroll the page.
    const scrolls = e.type === "pointercancel" && !turned && !sz && !again
    it.touched = performance.now()
    it.e.classList.remove("up")
    gx.hidden = gy.hidden = true
    drag = null
    it.note = ""
    if (scrolls) {
      const was = h!.l.find((o) => o.it === it)?.was
      if (was) Object.assign(it, was)
      put(it)
      pick(null)
    } else if (turned) {
      it.free = true
      it.stay = 0
    } else if (sz) react(big > 1.35 ? "bigger" : "size", it)
    else if (moved) {
      if (e.type !== "pointerup" || !hurl(it, v, h!, e.timeStamp))
        react("move", it)
    } else if (e.type === "pointerup") {
      if (job) career(it, +job)
      else if (it.d.id === "contact") {
        if (again) celebrate(it, openContact)
      } else if (it.d.file) download(it.d)
      else tap(it, e.timeStamp)
    }
  }
  on(root, "pointerup", release)
  on(root, "pointercancel", release)
  on(root, "pointerleave", () => {
    you.hidden = true
  })
  function career(it: Item, i: number) {
    // the career tile shows one job at a time, or the whole again
    const on = it.e.querySelector(`[data-job="${i}"]`),
      again = !on || on.ariaPressed === "true",
      [b, p] = [it.e.querySelector("b"), it.e.querySelector("span")]
    if (!b || !p) return
    it.e
      .querySelectorAll("[data-job]")
      .forEach((o) => o.setAttribute("aria-pressed", `${!again && o === on}`))
    ;[b.textContent, p.textContent] = again
      ? [t_.career.title, t_.career.text]
      : [JOBS[i].name, JOBS[i].text]
    tone(300 + i * 70, 420 + i * 70, 0.07, 0.07, "triangle")
  }
  on(board, "click", (e) => {
    const j = (e.target as HTMLElement).dataset?.job
    if (j && !e.detail) career(itemOf(e.target)!.it, +j)
  }) // keyboard
  /** The CV leaves with the visitor at the first click. */
  function download({ file }: Block) {
    el("a", { href: file, download: "" }).click()
    tone(420, 640, 0.08, 0.08, "triangle")
  }
  let tapped = 0
  function tap(it: Item, t: number) {
    if (t - tapped < 380 && !it.d.image) {
      snap()
      it.e.contentEditable = "true"
      it.e.focus()
      frame.hidden = true
    }
    tapped = t
  }
  on(board, "focusin", (e) => {
    const t = itemOf(e.target)
    if (t && !drag && !leaving && !t.isContentEditable) pick(t.it)
  })
  on(board, "focusout", (e) => {
    const t = itemOf(e.target)
    if (t?.isContentEditable) {
      t.contentEditable = "false"
      spread(t.it)
      react("text", t.it)
      if (DOG.test(t.textContent || "")) dog.call()
    }
  })
  on(
    window,
    "keydown",
    (e) => {
      if (document.querySelector("dialog[open]")) return
      if (
        e.key === "Enter" &&
        (e.target as ItemElement).it?.d.id === "contact"
      ) {
        e.preventDefault()
        const { it } = e.target as ItemElement
        celebrate(it, openContact)
        return
      }
      const { file } = (e.target as ItemElement).it?.d ?? {}
      if (e.key === "Enter" && file) {
        e.preventDefault()
        download((e.target as ItemElement).it.d)
        return
      }
      if ((document.activeElement as HTMLElement | null)?.isContentEditable) {
        if (e.key === "Escape") (document.activeElement as HTMLElement).blur()
        return
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "z") {
        e.preventDefault()
        if (history.length) restore(history.pop()!)
        return
      }
      if (
        !sel ||
        paused ||
        (e.target as Element).closest?.(".pc,input,[data-job]")
      )
        return
      const d = {
        ArrowLeft: [-4, 0],
        ArrowRight: [4, 0],
        ArrowUp: [0, -4],
        ArrowDown: [0, 4],
      }[e.key]
      if (d) {
        e.preventDefault()
        snap()
        sel.x += d[0]
        sel.y += d[1]
        put(sel)
      }
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault()
        remove()
      }
    },
    { capture: true }
  ) // before the arrow keys of the site, which change page

  // ---------- Polémil's cursor ----------
  let px = 0,
    py = 0
  const mine = (it: Item) =>
    alert ||
    aim === it ||
    sizing ||
    paused ||
    caught ||
    flying ||
    drag?.it === it ||
    performance.now() - (it.scrub ?? -1e9) < 700 ||
    it.e.isContentEditable ||
    !items.includes(it) // the visitor has it
  // Slides to a point of the page. `each` gets the progress and may return false to stop there.
  function move(
    x: number,
    y: number,
    ms = 650,
    each?: ((progress: number) => boolean | void) | null,
    arc = 18
  ): Promise<boolean> {
    const X = board.offsetLeft + x * k,
      Y = board.offsetTop + y * k,
      x0 = px,
      y0 = py,
      t0 = performance.now()
    ms = calm ? 1 : ms
    return new Promise<boolean>((r) => {
      const f = (n: number) => {
        if (dead) return
        if (paused || caught || flying || alert) return r(false)
        const t = Math.max(0, Math.min(1, (n - t0) / ms)),
          s = t * t * (3 - 2 * t)
        px = x0 + (X - x0) * s
        py = y0 + (Y - y0) * s - Math.sin(t * Math.PI) * arc
        him.style.transform = `translate(${px}px,${py}px)`
        if (each?.(s) === false) return r(false)
        t < 1 ? requestAnimationFrame(f) : r(true)
      }
      requestAnimationFrame(f)
    })
  }
  // One sentence at a time, long enough to be read. What he says on his own waits for a silence; an answer to the visitor does not.
  let talkEnd = 0,
    excusing = false,
    hush: Timer | undefined
  const speak = (t: string, ms = 0) => {
    ms = Math.max(ms, 1300 + t.length * 50)
    said.textContent = t
    said.classList.remove("off")
    clearTimeout(hush)
    hush = setTimeout(() => said.classList.add("off"), ms)
    talkEnd = performance.now() + ms
    return ms
  }
  const say = (t: string, ms?: number) => {
    if (alert?.stolen) return // nothing else to say, see robbery
    excuseOn = null
    speak(t, ms)
  }
  const silent = (gap = 2500) => !excusing && performance.now() > talkEnd + gap
  const mid = (it: Item): Point => {
    const q = box(it)
    return [it.x + q.w * 0.6, it.y + q.h * 0.6]
  }
  const far = (x: number, y: number) =>
    Math.max(
      240,
      Math.min(
        700,
        Math.hypot(
          board.offsetLeft + x * k - px,
          board.offsetTop + y * k - py
        ) * 1.15
      )
    )
  const glide = (x: number, y: number) => move(x, y, far(x, y))

  // How far it leans from its own angle, by the shortest way round.
  const tilt = (it: Item) => {
    const d = (it.r - (it.d.tilt || 0)) % 360
    return d > 180 ? d - 360 : d < -180 ? d + 360 : d
  }
  const LEAN = 10 // a small tilt is a choice, more is a mistake

  // Takes an item, carries it, then pulls its corner. Lets go as soon as the visitor takes it.
  let carried: Carried | null = null
  async function shape(it: Item, [x, y, s]: Place, room: Item[] = []) {
    await glide(...mid(it))
    if (mine(it)) return false
    if (it === sel) pick(null)
    hold(it)
    it.e.classList.add("up")
    board.append(it.e)
    carried = { it, to: [x, y, s], at: performance.now() }
    await wait(110)
    makeRoom(room.filter((o) => !mine(o)))
    const x0 = it.x,
      y0 = it.y,
      [mx, my] = mid(it)
    let ok = true
    if (Math.hypot(x - x0, y - y0) > 2)
      ok = await move(
        mx + x - x0,
        my + y - y0,
        Math.max(380, Math.min(950, Math.hypot(x - x0, y - y0) * k * 1.8)),
        (t) => {
          if (mine(it)) return false
          it.x = x0 + (x - x0) * t
          it.y = y0 + (y - y0) * t
          put(it)
        },
        0
      )
    if (alert && dropped?.it === it) return false // stopped short: see guard
    carried = null
    it.e.classList.remove("up")
    if (ok && Math.abs(s / it.s - 1) > 0.03) {
      const q = box(it),
        s0 = it.s
      await move(it.x + q.w, it.y + q.h, 300, null, 4)
      const to = (f: number) => {
        const a = it.s
        return move(
          it.x + (q.w * f) / s0,
          it.y + (q.h * f) / s0,
          420,
          (t) => {
            if (mine(it)) return false
            it.s = a + (f - a) * t
            put(it)
          },
          0
        )
      }
      ok = !mine(it) && (await to(s * (s > s0 ? 1.07 : 0.94))) && (await to(s)) // a little too far, then back
    }
    if (ok && Math.abs(tilt(it)) > 0.5) {
      // takes a corner and turns it upright
      const q = box(it),
        cx = it.x + q.w / 2,
        cy = it.y + q.h / 2,
        r1 = it.r - tilt(it),
        r0 = r1 + tilt(it)
      const corner = (a: number): Point => {
        a *= Math.PI / 180
        return [
          cx + (q.w / 2) * Math.cos(a) + (q.h / 2) * Math.sin(a),
          cy + (q.w / 2) * Math.sin(a) - (q.h / 2) * Math.cos(a),
        ]
      }
      const turnTo = (a: number, b: number, ms: number) => {
        const t0 = performance.now()
        return new Promise<boolean>((done) => {
          const f = (n: number) => {
            if (dead) return
            if (mine(it)) return done(false)
            const t = Math.max(0, Math.min(1, (n - t0) / ms))
            it.r = a + (b - a) * t * t * (3 - 2 * t)
            put(it)
            const [x, y] = corner(it.r)
            px = board.offsetLeft + x * k
            py = board.offsetTop + y * k
            him.style.transform = `translate(${px}px,${py}px)`
            t < 1 ? requestAnimationFrame(f) : done(true)
          }
          requestAnimationFrame(f)
        })
      }
      const over =
        r1 - Math.sign(r0 - r1) * Math.min(5, Math.abs(r0 - r1) * 0.15) // a little too far, then back
      ok =
        (await move(...corner(r0), 320, null, 4)) &&
        !mine(it) &&
        (await turnTo(
          r0,
          over,
          calm ? 1 : Math.min(900, 320 + Math.abs(r0 - r1) * 5)
        )) &&
        (await turnTo(over, r1, calm ? 1 : 220))
      if (ok) {
        it.r = it.d.tilt || 0
        put(it)
      }
    }
    if (ok) noise(0.03, 1900, 0.07)
    hold(null)
    return ok
  }
  const rect = (it: Item, [x, y, s]: Place = [it.x, it.y, it.s]): Rect => {
    const q = box(it),
      f = s / it.s
    return [x, y, x + q.w * f, y + q.h * f]
  }
  const cover = (a: Rect, b: Rect) =>
    Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) *
    Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]))
  const area = (a: Rect) => (a[2] - a[0]) * (a[3] - a[1])
  const blockers = (it: Item, to: Place) => {
    const a = rect(it, to)
    return items.filter((o) => o !== it && cover(a, rect(o)) > 4)
  }
  const theirs = (it: Item) =>
    it.e === under ||
    it.free ||
    it.dup ||
    mine(it) ||
    (it === sel && performance.now() - seen < 8000)
  // Items that must move too so that `it` can go home, or nothing if the visitor holds one of them.
  function inWay(it: Item) {
    const all = [it]
    for (const o of all)
      for (const b of blockers(o, home(o.d)))
        if (!all.includes(b)) {
          if (theirs(b) || placed(b)) return null
          all.push(b)
        }
    return all.slice(1)
  }
  // The free place closest to its own, a little smaller if the page is full.
  function spot(
    it: Item,
    s: number,
    [hx, hy]: Place | Point = home(it.d),
    taken = items.filter((o) => o !== it).map((o) => rect(o))
  ) {
    const q = box(it),
      m = mode === "tall" ? 8 : 14
    let best: Place | null = null,
      near = 1e9
    for (const f of [1, 0.9, 0.8, 0.7, 0.6]) {
      const w = (q.w * s * f) / it.s,
        h = (q.h * s * f) / it.s
      for (let y = m; y <= PH - h - m; y += 10)
        for (let x = m; x <= PW - w - m; x += 10) {
          const d = Math.hypot(x - hx, y - hy)
          if (
            d < near &&
            !taken.some((b) => cover([x, y, x + w, y + h], b) > 4)
          ) {
            near = d
            best = [x, y, s * f]
          }
        }
      if (best) return best
    }
    return null
  }
  // Where he can put it down without covering anything, and who makes room for it.
  function landing(it: Item): [Place, Item[]] {
    const room = inWay(it)
    return room
      ? [home(it.d), room]
      : [spot(it, home(it.d)[2]) || [it.x, it.y, it.s], []]
  }
  function makeRoom(list: Item[]) {
    for (const o of list) {
      go(o)
      ;[o.x, o.y, o.s] = home(o.d)
      put(o)
    }
  }
  const placed = (it: Item) => {
    const [x, y, s] = home(it.d)
    return (
      Math.hypot(it.x - x, it.y - y) < 3 &&
      Math.abs(it.s / s - 1) < 0.03 &&
      Math.abs(tilt(it)) < 1
    )
  }

  // Is it still readable where the visitor left it?
  function lost(it: Item) {
    if (it.dup) return false // copies belong to the visitor
    if (Math.abs(tilt(it)) > LEAN) return true
    const a = rect(it),
      [x, y, s] = home(it.d),
      size = it.s / s
    if (
      cover(a, [0, 0, PW, PH]) < area(a) * 0.93 ||
      (size > 1.6 && it.s > (it.granted || 0) * 1.02) ||
      size < 0.62
    )
      return true
    if (
      items.some((o) => {
        if (o === it) return false
        const b = rect(o)
        return cover(a, b) > 0.1 * Math.min(area(a), area(b))
      })
    )
      return true
    return !it.granted && Math.hypot(it.x - x, it.y - y) > PW * 0.45
  }
  const count: Record<string, number> = {},
    turn = <Line>(key: string, lines: Line[]) =>
      lines[
        (count[key] =
          (count[key] ?? Math.floor(Math.random() * lines.length)) + 1) %
          lines.length
      ]
  // Says something the first time, then only now and then.
  const quietFor: Record<string, number> = {},
    maybe = (key: string, lines: string[], odds = 0.33) => {
      if (!silent()) return
      if (quietFor[key]-- > 0) return
      quietFor[key] = Math.round((1 / odds - 1) * (0.8 + Math.random() * 0.6))
      say(turn(key, lines))
    }
  let spoke = -1e9
  function onWidth(before: string | undefined) {
    // once the visitor has let go, never while the edge is moving
    const now = performance.now()
    if (before === mode || now - spoke < 15000) return
    spoke = now
    maybe(`width-${mode}`, lines.width[mode], 0.4)
  }
  async function putBack(it: Item) {
    it.back = (it.back || 0) + 1
    if (it.back > 3) {
      it.back = 0
      it.stay = performance.now() + 25000
      await glide(...mid(it))
      say(turn("yield", lines.yield), 3200)
      return
    }
    const r = it.r
    it.r = it.d.tilt || 0
    const only = !lost(it)
    it.r = r // it only leans: he straightens it where it is
    if (only) {
      maybe("lean", lines.lean, 0.6)
      if (!(await shape(it, [it.x, it.y, it.s])))
        say(turn("yours", lines.yours))
      return
    }
    const [to, room] = landing(it)
    maybe("back", lines.back, 0.6)
    if (await shape(it, to, room)) {
      it.free = false
      it.granted = 0
    } else say(turn("yours", lines.yours))
  }

  // The visitor picked a colour that does not show enough: he measures it, then finds another.
  async function recolor(it: Item) {
    await glide(...mid(it))
    if (mine(it) || !weak(it)) return
    const fr = (v: number) =>
      v.toLocaleString(document.documentElement.lang, {
        maximumFractionDigits: 1,
      })
    it.note = `${words.contrast} ${fr(weak(it))}`
    hold(it)
    maybe("contrast", lines.contrast, 0.5)
    await wait(1000)
    if (!mine(it) && weak(it)) {
      const used = items.filter((o) => o !== it).map((o) => o.bg),
        ok = good(it)
      if (!it.bg) {
        it.fg = it.d.color
        put(it)
        if (weak(it)) paint(it, ok[0])
      } else
        paint(
          it,
          it.d.background && ok.includes(it.d.background)
            ? it.d.background
            : ok.find((c) => !used.includes(c)) || ok[0]
        )
      for (const o of copies(it)) {
        Object.assign(o, { bg: it.bg, fg: it.fg })
        put(o)
      }
      tone(420, 640, 0.08, 0.08, "triangle")
      it.note = `${words.contrast} ${fr(contrast(it.bg || it.fg || ink(sheetColor()), sheetColor()))}`
      await wait(1000)
    }
    it.note = ""
    if (held === it) hold(null)
  }

  const LINES = { color: lines.color, font: lines.font, text: lines.text }
  let asked: Asked | null = null
  // What the visitor just did: he answers it before going on with his own page.
  function react(
    kind: "move" | "size" | "bigger" | "delete" | "color" | "font" | "text",
    it: Item
  ) {
    if (kind === "move" || kind === "size" || kind === "bigger") {
      it.free = true
      it.stay = 0
      if (!lost(it)) tease(kind, kind === "move" ? lines.move : lines.size)
      return
    }
    asked = { kind, it }
  }
  async function answer(asked: Asked) {
    const { kind, it } = asked
    if (asked.kind === "ask") {
      await obey(it, asked.what)
      await wait(500)
      return
    }
    if (asked.kind === "caught") {
      // back to its place, or where it was if it is a copy
      if (!items.includes(it) || mine(it)) return
      const old = it.dup && asked.what.l.find((o) => o.it === it)?.was
      await wait(350)
      const [to, room]: [Place, Item[]] = old
        ? [[old.x, old.y, old.s], []]
        : landing(it)
      if (await shape(it, to, room)) {
        it.free = false
        it.granted = 0
      }
      return
    }
    if (kind === "drop") {
      say(turn("onIt", lines.onIt))
      await wait(400)
      it.touched = 0
      if (it === sel) pick(null)
      return tweak(it)
    }
    if (kind === "delete" && it.d.image) {
      await glide(it.x + 40, it.y + 40)
      if (items.includes(it)) return
      say(turn("dogDeleted", lines.dogDeleted))
      await wait(700)
      bringBack(it)
    } else if (kind === "delete") {
      await glide(it.x + 30, it.y + 20)
      say(turn("deleted", lines.deleted))
    } else if (kind === "color" && weak(it))
      return // he deals with it right after
    else {
      await glide(...mid(it))
      if (kind in LINES) maybe(kind, LINES[kind as keyof typeof LINES], 0.5)
    }
    await wait(500)
  }

  function bringBack(it: Item) {
    if (dead || items.includes(it)) return
    items.push(it)
    board.append(it.e)
    put(it)
    it.e.classList.add("pop")
    tone(420, 170, 0.11, 0.25, "sawtooth")
  }

  const glaze = (it: Item): Promise<Pane | null> =>
    createPane(it.e, it.e.querySelector("img")!).catch(() => null)
  // The photo is deleted without its dog: it breaks at once.
  async function smash(it: Item) {
    const pane = calm ? null : await glaze(it)
    if (!dead && items.includes(it)) {
      pane?.burst()
      takeOut(it)
      noise(0.25, 2600, 0.5)
      react("delete", it)
    }
    pane?.remove()
  }

  // The photo is deleted while its dog is in: he drops everything and runs round it in a panic, shouting, while it cracks. The dog breaks out and takes him away.
  async function robbery(it: Item) {
    const pause = (ms: number) => new Promise((r) => setTimeout(r, ms)), // to be read, even without motion
      load = dog.wake()
    doomed = it
    flying = null
    const fell = letGoOf(it)
    alert = { it, at: performance.now(), hot: true, stolen: true }
    if (fell) fall(fell)
    said.classList.add("off")
    him.classList.remove("gasp", "joy")
    void him.offsetWidth
    him.classList.add("gasp")
    excuseOn = null
    speak(turn("photoGone", lines.photoGone))
    tone(620, 900, 0.09, 0.07)
    const glass = calm ? null : glaze(it)
    let pane: Pane | null = null
    void glass?.then((p) => (pane = p))
    await panic(it, (part) => pane?.crack(part))
    await Promise.all([calm && pause(1500), Promise.race([load, pause(1500)])])
    if (dead) return
    him.classList.remove("gasp")
    const theft =
      doomed === it &&
      items.includes(it) &&
      dog.steal(it.e.getBoundingClientRect())
    doomed = null
    if (!theft) {
      void glass?.then((p) => p?.remove())
      alert = null // the visitor changed their mind
      return
    }
    // The dog is drawn on the next frame: the photo leaves then, not before.
    await new Promise(requestAnimationFrame)
    if (drag?.it === it) drag = null
    const { ms } = dog.bite(it.e.getBoundingClientRect())
    ;(pane as Pane | null)?.burst()
    takeOut(it)
    void glass?.then((p) => p?.remove())
    noise(0.25, 2600, 0.5)
    tone(1900, 700, 0.12, 0.12, "triangle")
    said.classList.add("off")
    if (!calm) await pause(ms)
    him.classList.add("unborn")
    await theft
    await pause(dog.isIn() ? 2500 : 1300) // caught, he gives him back once the smoke is gone
    if (dead) return
    await born(px, py)
    for (const line of lines.stolen) {
      await pause(speak(line) + 200)
      if (dead) return
    }
    bringBack(it)
    alert = null
    rest = performance.now() + 1200
  }
  // Darts round an item, wherever the visitor takes it, unless they hold him. Ends up in the way of the dog.
  function panic(it: Item, onCrack: (part: number) => void) {
    // From the centre of the item, in halves of its size: always outside.
    const around = [
      [1.15, 0.1],
      [-1.2, -0.3],
      [-0.5, -1.12],
      [1.2, -0.5],
      [0.9, 0.75],
      [-1.2, 0.5],
    ]
    let cracks = 0
    let from: Point = [px, py],
      leg = 0,
      t0 = performance.now()
    const begin = t0
    return new Promise<void>((done) => {
      const f = (n: number) => {
        if (dead || doomed !== it) return done()
        const r = it.e.getBoundingClientRect(),
          o = root.getBoundingClientRect(),
          last = calm || leg >= around.length,
          bite = dog.bite(r),
          [ax, ay] = around[Math.min(leg, around.length - 1)]
        let to: Point = last
          ? [bite.x, bite.y]
          : [
              r.left + (r.width / 2) * (1 + ax),
              r.top + (r.height / 2) * (1 + ay),
            ]
        to = [
          Math.max(8, Math.min(o.width - 32, to[0] - o.left)),
          Math.max(8, Math.min(o.height - 32, to[1] - o.top)),
        ]
        // The glass gives way in jerks, more and more.
        const part = Math.min(1, (n - begin - 350) / 2000),
          jerk = Math.floor(part * 9) / 9
        if (jerk > cracks) {
          cracks = jerk
          onCrack(jerk ** 1.4)
          noise(0.04, 3200 + 1500 * Math.random(), 0.2 + jerk * 0.2)
        }
        if (caught) {
          ;[from, t0] = [[px, py], n]
          return requestAnimationFrame(f)
        }
        // The first run is the longest.
        const t = Math.max(0, Math.min(1, (n - t0) / (leg ? 270 : 480))),
          s = calm ? 1 : t * t * (3 - 2 * t),
          shake = calm ? 0 : 2.5
        px = from[0] + (to[0] - from[0]) * s
        py = from[1] + (to[1] - from[1]) * s
        him.style.transform = `translate(${px + shake * Math.sin(n / 11)}px,${py + shake * Math.cos(n / 8)}px)`
        if (t === 1 && !last) {
          leg++
          from = [px, py]
          t0 = n
        }
        // He freezes there, trembling, just long enough to see it coming.
        if (last && (calm || n - t0 > 270 + 450)) return done()
        requestAnimationFrame(f)
      }
      requestAnimationFrame(f)
    })
  }

  async function obey(it: Item, what: string) {
    await glide(...mid(it))
    if (mine(it)) {
      pinned = null
      pin.hidden = true
      return
    }
    let done = true
    if (what === "why") say(it.d.why, 4200)
    else if (what === "color") {
      if (it.d.image) {
        say(turn("noPaint", lines.noPaint))
        done = false
      } else {
        const used = items.map((o) => o.bg),
          c = good(it).filter(
            (o) => o !== it.fg && o !== it.bg && !used.includes(o)
          ),
          n =
            c[Math.floor(Math.random() * c.length)] ||
            good(it)[0] ||
            it.bg ||
            PAPER
        hold(it)
        await wait(350)
        paint(it, n)
        spread(it)
        tone(420, 640, 0.08, 0.08, "triangle")
        say(turn("done", lines.done))
        await wait(500)
        hold(null)
      }
    } else if (what === "front") {
      const p = LAYOUTS[mode],
        n = p.reduce((b, o, i) => (o[it.d.id][2] > p[b][it.d.id][2] ? i : b), 0)
      if (n === page % p.length && placed(it)) {
        say(turn("already", lines.already))
        done = false
      } else {
        page = n
        it.free = false
        say(turn("around", lines.around))
        await shape(it, ...landing(it))
      }
    } else {
      let to: Place | null = null
      const q = box(it)
      for (const f of [1.4, 1.28, 1.18, 1.1]) {
        for (const [ax, ay] of [
          [0, 0],
          [1, 0],
          [0, 1],
          [1, 1],
          [0.5, 0.5],
        ]) {
          const t: Place = [
              it.x - q.w * (f - 1) * ax,
              it.y - q.h * (f - 1) * ay,
              it.s * f,
            ],
            a = rect(it, t)
          if (
            a[0] > 12 &&
            a[1] > 12 &&
            a[2] < PW - 12 &&
            a[3] < PH - 12 &&
            !blockers(it, t).length
          ) {
            to = t
            break
          }
        }
        if (to) break
      }
      if (!to) {
        const t = spot(it, it.s * 1.22, [it.x, it.y])
        if (
          t &&
          t[2] > it.s * 1.08 &&
          Math.hypot(t[0] - it.x, t[1] - it.y) < PW * 0.3
        )
          to = t
      }
      if (to) {
        say(turn("bigger", lines.bigger))
        if (await shape(it, to)) {
          it.free = true
          it.granted = it.s
          it.back = 0
        }
      } else {
        say(turn("tooBig", lines.tooBig), 3400)
        done = false
      }
    }
    pin.textContent = done ? "✓" : "✕"
    pin.classList.add(done ? "ok" : "no")
    it.touched = performance.now()
    clearTimeout(pinTimer)
    pinTimer = setTimeout(() => {
      if (pinned === it) {
        pinned = null
        pin.hidden = true
      }
    }, 2600)
    await wait(what === "why" ? 2600 : 900)
  }

  // ---------- the contact button ----------
  // Glides without being an action of his: used while everything else is on hold.
  function step(x: number, y: number, ms: number) {
    const me = alert,
      x0 = px,
      y0 = py,
      t0 = performance.now()
    const f = (n: number) => {
      if (dead || alert !== me) return
      const t = calm ? 1 : Math.max(0, Math.min(1, (n - t0) / ms)),
        s = t * t * (3 - 2 * t)
      px = x0 + (x - x0) * s
      py = y0 + (y - y0) * s
      him.style.transform = `translate(${px}px,${py}px)`
      if (t < 1) requestAnimationFrame(f)
    }
    requestAnimationFrame(f)
  }
  // He pops out of nothing: a balloon swells, bursts, and lets the arrow out.
  async function born(x: number, y: number) {
    px = x
    py = y
    him.style.transform = `translate(${px}px,${py}px)`
    him.classList.remove("unborn", "born")
    void him.offsetWidth
    him.classList.add("born")
    await popArrow(him.querySelector("svg")!, {
      onBreath: () => noise(0.13, 700, 0.06),
      onBurst: () => {
        noise(0.07, 1800, 0.5)
        tone(520, 90, 0.09, 0.2, "triangle")
      },
    })
    him.classList.remove("born")
  }
  function beside(b: DOMRect): Point {
    // next to a box, never on it
    const o = root.getBoundingClientRect(),
      W = root.clientWidth,
      H = root.clientHeight,
      l = b.left - o.left,
      rgt = b.right - o.left,
      t = b.top - o.top,
      m = t + b.height / 2 - 12
    return rgt + 250 < W
      ? [rgt + 16, m]
      : l > 330
        ? [l - 118, m]
        : [Math.min(l + 20, W - 110), Math.min(b.bottom - o.top + 10, H - 60)]
  }
  // The pointer is heading for the button: he freezes, whatever he is doing, and the button stays where it is.
  // Once it is on the button, he lets go of the block he was carrying. He fetches it when the pointer leaves.
  let dropped: Carried | null = null,
    planted: Item | null = null
  /** Stops what he was doing, for this item. Returns the block that he drops. */
  function letGoOf(it: Item) {
    const fell =
      carried &&
      carried.it !== it &&
      items.includes(carried.it) &&
      drag?.it !== carried.it
        ? carried
        : null
    if (fell) dropped = fell
    else {
      hold(null)
      it.e.classList.remove("up")
    }
    carried = null
    return fell
  }
  function guard(it: Item) {
    if (alert) return
    if (it.e.classList.contains("go")) {
      const c = getComputedStyle(it.e)
      it.x = parseFloat(c.left) / k
      it.y = parseFloat(c.top) / k
      it.s = parseFloat(c.fontSize) / k
      it.e.classList.remove("go")
      put(it)
    }
    alert = { it, at: performance.now() }
    letGoOf(it)
    // He only steps aside if he, or what he says, would cover the button.
    const o = root.getBoundingClientRect(),
      b = it.e.getBoundingClientRect(),
      x = b.left - o.left,
      y = b.top - o.top
    if (
      px + 240 > x &&
      px - 10 < x + b.width &&
      py + 150 > y &&
      py - 110 < y + b.height
    )
      step(...beside(b), 420)
  }
  function relax() {
    if (!alert || alert.stolen || leaving) return
    if (alert.hot) said.classList.add("off")
    alert = null
    rest = performance.now() + 1200
    if (dropped) {
      dropped.it.e.classList.remove("up")
      hold(null)
    }
  }
  // The block falls to the bottom of the page, where it hides the least, behind the others.
  function fall({ it }: Carried) {
    hold(null)
    it.e.classList.remove("up")
    board.prepend(it.e)
    const q = box(it),
      x0 = it.x,
      y0 = it.y,
      r0 = it.r,
      lean = (Math.random() < 0.5 ? -1 : 1) * (6 + Math.random() * 7),
      a = (Math.abs(lean) * Math.PI) / 180
    const y1 = Math.max(
      y0,
      PH - 6 - (q.w * Math.sin(a) + q.h * Math.cos(a) + q.h) / 2
    )
    let x1 = x0,
      best = 1e9
    for (let x = 10; x < PW - q.w - 10; x += 15) {
      const at: Rect = [x, y1, x + q.w, y1 + q.h],
        cost =
          Math.abs(x - x0) * 12 +
          items.reduce(
            (n, o) =>
              n +
              (o === it ? 0 : cover(at, rect(o)) * (o === alert?.it ? 9 : 1)),
            0
          )
      if (cost < best) {
        best = cost
        x1 = x
      }
    }
    const T = calm ? 0.001 : Math.max(0.12, Math.sqrt((y1 - y0) / 1500)),
      v = 3000 * T * 0.28,
      B = calm ? 0 : (2 * v) / 3000,
      t0 = performance.now()
    let hit = false
    const f = (n: number) => {
      if (dead || drag?.it === it || sizing || paused || !items.includes(it))
        return
      const t = Math.max(0, (n - t0) / 1000),
        u = Math.min(1, t / (T + B)),
        b = Math.min(B, Math.max(0, t - T))
      it.x = x0 + (x1 - x0) * u
      it.r = r0 + lean * u
      it.y = t < T ? y0 + (y1 - y0) * (t / T) ** 2 : y1 - (v * b - 1500 * b * b)
      put(it)
      if (t >= T && !hit) {
        hit = true
        noise(0.16, 190, 0.5)
        tone(150, 55, 0.14, 0.2, "triangle")
      }
      if (u < 1) requestAnimationFrame(f)
    }
    requestAnimationFrame(f)
  }
  // He holds his breath while the pointer stays on the button, with long silences between his sentences.
  let gasped = -1e9
  async function startle() {
    if (!alert) return
    const me = alert,
      still = () => !dead && alert === me
    if (me.hot) return
    me.hot = true
    const fell = dropped
    if (fell) fall(fell)
    him.classList.remove("gasp")
    void him.offsetWidth
    him.classList.add("gasp")
    while (still() && excusing) await wait(200)
    if (!still()) return
    const again = performance.now() - gasped < 20000
    gasped = performance.now()
    if (!again) {
      say(turn("gasp", lines.gasp))
      tone(620, 900, 0.09, 0.07)
    }
    const next: Array<[number, "open" | "push" | "drop" | "hold"]> = [
      [again ? 3500 : 900, "open"],
      [3500, fell ? "drop" : "push"],
      [6000, "push"],
      [8000, "hold"],
      [14000, "hold"],
    ]
    for (const [gap, key] of next) {
      while (still() && !silent(gap)) await wait(150)
      if (!still()) return
      say(turn(key, lines[key]))
    }
  }
  // The visitor opens the form: confetti first, which keeps falling while the page changes.
  let leaving = false
  function celebrate(it: Item, next: () => void) {
    if (leaving) return
    leaving = true
    pick(null)
    if (!alert) guard(it)
    if (alert) (alert as { hot?: boolean }).hot = true
    circle(null)
    hint.classList.add("off")
    if (calm) {
      leaving = false
      return next()
    }
    confetti(it.e.getBoundingClientRect(), COLORS.slice(1))
    him.classList.remove("gasp")
    him.classList.add("joy")
    say(turn("joy", lines.joy), 1500)
    ;[523, 659, 784, 1047].forEach((n, i) =>
      setTimeout(() => tone(n, n * 1.01, 0.16, 0.1, "triangle"), i * 80)
    )
    setTimeout(() => {
      leaving = false
      him.classList.remove("joy")
      if (!dead) next()
    }, 750)
  }
  let trail: { x: number; y: number; t: number; v: Point } | null = null
  const gap = (x: number, y: number, b: DOMRect, m = 0) =>
    Math.hypot(
      Math.max(b.left - m - x, 0, x - b.right - m),
      Math.max(b.top - m - y, 0, y - b.bottom - m)
    )
  on(root, "pointermove", (e) => {
    if (e.pointerType !== "mouse" || drag || paused || caught) {
      trail = null
      return
    }
    const n = e.timeStamp,
      x = e.clientX,
      y = e.clientY,
      was = trail,
      dt = trail ? n - trail.t : 0,
      v: Point =
        trail && dt < 120 && dt > 0
          ? [
              trail.v[0] * 0.5 + ((x - trail.x) / dt) * 0.5,
              trail.v[1] * 0.5 + ((y - trail.y) / dt) * 0.5,
            ]
          : trail && !dt
            ? trail.v
            : [0, 0]
    trail = { x, y, t: n, v }
    if (sneaking) return
    // The button came under a mouse that was not moving: his doing.
    if (!alert && was)
      planted ||=
        items.find(
          (o) =>
            o.d.id === "contact" &&
            !o.dup &&
            !gap(was.x, was.y, o.e.getBoundingClientRect())
        ) || null
    if (planted) {
      if (
        items.includes(planted) &&
        gap(x, y, planted.e.getBoundingClientRect()) < 14
      )
        return
      planted = null
    }
    if (alert) {
      const d = gap(x, y, alert.it.e.getBoundingClientRect())
      if (d > 90 || (alert.hot && d > 14)) relax()
      else if (!d) startle()
      return
    }
    if (!drawn || (e.target as Element).closest(".tools,.pc,.grip")) return
    const it = items.find((o) => {
      if (
        o.d.id !== "contact" ||
        o.e.isContentEditable ||
        flying ||
        asked?.kind === "caught" ||
        (o.free && lost(o))
      )
        return false
      const b = o.e.getBoundingClientRect(),
        d = gap(x, y, b)
      return d < 40 || (d < 320 && gap(x + v[0] * 220, y + v[1] * 220, b) < 16)
    })
    if (it) guard(it)
  })
  on(root, "pointerleave", () => {
    planted = null
    relax()
  })

  // ---------- his own ideas ----------
  // He circles the contact button with a pen. The line follows the button, then fades.
  const ring = document.createElementNS("http://www.w3.org/2000/svg", "svg")
  ring.setAttribute("class", "pen")
  ring.setAttribute("viewBox", "0 0 100 100")
  ring.setAttribute("preserveAspectRatio", "none")
  ring.setAttribute("aria-hidden", "true")
  ring.innerHTML =
    '<path pathLength="1" d="M20 9C48-3 86 1 96 26C105 56 86 95 48 97C12 99-3 76 3 44C8 18 34 2 72 7"/>'
  over.prepend(ring)
  const line = ring.firstChild as SVGPathElement
  let circled: Item | null = null
  function circle(it: Item | null) {
    clearTimeout(ringTimer)
    circled = it
    ring.classList.toggle("on", !!it)
    if (it) circleAt()
  }
  function circleAt() {
    if (!circled) return
    if (!items.includes(circled)) return circle(null)
    const b = circled.e,
      m = b.offsetHeight * (tall ? 0.2 : 0.3),
      c = sheetColor()
    ring.style.cssText = `left:${board.offsetLeft + b.offsetLeft - m}px;top:${board.offsetTop + b.offsetTop - m}px;width:${b.offsetWidth + 2 * m}px;height:${b.offsetHeight + 2 * m}px;transform:rotate(${circled.r}deg);stroke:${contrast(CORAL, c) >= 1.5 ? CORAL : ink(c)}`
  }
  async function pitch(ms = 9000) {
    const it = items.find((o) => o.d.id === "contact" && !o.dup)
    if (
      hasWritten() ||
      !it ||
      it.e === under ||
      mine(it) ||
      it === sel ||
      (it.free && lost(it))
    )
      return
    line.style.strokeDashoffset = "1"
    const total = line.getTotalLength()
    const on_ = (t: number): Point => {
      const p = line.getPointAtLength(total * t),
        q = box(it),
        m = q.h * (tall ? 0.2 : 0.3),
        a = (it.r * Math.PI) / 180,
        x = (p.x / 100 - 0.5) * (q.w + 2 * m),
        y = (p.y / 100 - 0.5) * (q.h + 2 * m)
      return [
        it.x + q.w / 2 + x * Math.cos(a) - y * Math.sin(a),
        it.y + q.h / 2 + x * Math.sin(a) + y * Math.cos(a),
      ]
    }
    if (!(await glide(...on_(0))) || mine(it)) return
    circle(it)
    noise(0.25, 2600, 0.03)
    const ok = await new Promise<boolean>((done) => {
      const t0 = performance.now(),
        f = (n: number) => {
          if (dead) return
          if (mine(it)) return done(false)
          const t = calm ? 1 : Math.max(0, Math.min(1, (n - t0) / 850)),
            s = t * t * (3 - 2 * t),
            [x, y] = on_(s)
          line.style.strokeDashoffset = `${1 - s}`
          px = board.offsetLeft + x * k
          py = board.offsetTop + y * k
          him.style.transform = `translate(${px}px,${py}px)`
          t < 1 ? requestAnimationFrame(f) : done(true)
        }
      requestAnimationFrame(f)
    })
    if (!ok) {
      line.style.strokeDashoffset = "0"
      ringTimer = setTimeout(() => circle(null), 1500)
      return
    }
    maybe("pitch", lines.pitch, 0.5)
    if (ms) ringTimer = setTimeout(() => circle(null), ms)
    const [x, y] = beside(it.e.getBoundingClientRect())
    await move((x - board.offsetLeft) / k, (y - board.offsetTop) / k, 420)
    await wait(1200)
  }
  // The mouse hangs about on the page: he slips the contact button under it, without a word.
  let lazy: { x: number; y: number; t: number; in: number } | null = null,
    sneaking = false,
    sneaked = -1e9
  on(root, "pointermove", (e) => {
    if (e.pointerType !== "mouse") return
    const n = performance.now()
    if (!lazy) lazy = { x: e.clientX, y: e.clientY, t: n, in: n }
    else if (Math.hypot(e.clientX - lazy.x, e.clientY - lazy.y) > 8)
      Object.assign(lazy, { x: e.clientX, y: e.clientY, t: n })
  })
  on(root, "pointerleave", () => {
    lazy = null
  })
  const pointed = (): Point => {
    if (!lazy) return [-1, -1]
    const b = board.getBoundingClientRect()
    return [(lazy.x - b.left) / k, (lazy.y - b.top) / k]
  }
  const inside = ([x, y]: Point, a: Rect, m = 0) =>
    x > a[0] + m && x < a[2] - m && y > a[1] + m && y < a[3] - m
  // Where the button can go so that the pointer is on it, and where the blocks in the way go. Nothing may overlap.
  function slip(it: Item) {
    const [x, y] = pointed(),
      full = home(it.d)[2],
      q = box(it),
      M = mode === "tall" ? 8 : 12,
      others = items.filter((o) => o !== it),
      tries: Array<{ to: Place; wide: Rect; hit: Item[]; cost: number }> = []
    const stuck = (o: Item) =>
      mine(o) ||
      o.free ||
      o.dup ||
      o === sel ||
      (o.e === under && o.d.id === "career")
    for (const f of [1, 0.85, 0.7]) {
      const s = full * f,
        w = (q.w * s) / it.s,
        h = (q.h * s) / it.s
      for (const ax of [0.5, 0.35, 0.65, 0.2, 0.8])
        for (const ay of [0.5, 0.3, 0.7]) {
          const a = [x - w * ax, y - h * ay]
          a.push(a[0] + w, a[1] + h)
          if (a[0] < M || a[1] < M || a[2] > PW - M || a[3] > PH - M) continue
          const wide: Rect = [a[0] - M, a[1] - M, a[2] + M, a[3] + M],
            hit = others.filter((o) => cover(wide, rect(o)) > 0)
          if (!hit.some(stuck))
            tries.push({
              to: [a[0], a[1], s],
              wide,
              hit,
              cost:
                hit.length * 10 +
                (1 - f) * 12 +
                Math.abs(ax - 0.5) +
                Math.abs(ay - 0.5),
            })
        }
    }
    tries.sort((a, b) => a.cost - b.cost)
    for (const t of tries.slice(0, 12)) {
      const airy = (a: Rect): Rect => [a[0] - M, a[1] - M, a[2] + M, a[3] + M],
        taken = [
          t.wide,
          ...others.filter((o) => !t.hit.includes(o)).map((o) => airy(rect(o))),
        ],
        moves: Array<[Item, Place]> = []
      for (const o of t.hit) {
        const p = spot(o, o.s, [o.x, o.y], taken)
        if (!p || p[2] < o.s * 0.75) break
        moves.push([o, p])
        taken.push(airy(rect(o, p)))
      }
      if (moves.length === t.hit.length) return { to: t.to, moves }
    }
    return null
  }
  // The page changed under a mouse that has not moved: he may try again.
  function shifted(now: number) {
    const v = `${page}|${PW}|${k}`
    if (v === shiftedFrom) return
    shiftedFrom = v
    if (
      lazy &&
      lazy.t < sneaked &&
      under !== items.find((o) => o.d.id === "contact")?.e
    ) {
      sneaked = -1e9
      rest = Math.min(rest, now + 700)
      excuseOn = null
    }
  }
  const canSneak = () => {
    if (!lazy || !silent(1000) || hasWritten() || sel || drag || alert)
      return null
    const n = performance.now(),
      e = document.elementFromPoint(lazy.x, lazy.y),
      o = itemOf(e),
      it = items.find((o) => o.d.id === "contact" && !o.dup)
    if (
      !it ||
      it.free ||
      mine(it) ||
      o === it.e ||
      !(o || e === board) ||
      n - sneaked < 20000 ||
      n - touchedAt < 5000 ||
      n - lazy.in < 4000 ||
      n - lazy.t < (o ? 3500 : 1200)
    )
      return null
    return it
  }
  // A way there that goes around the blocks, on a grid; through them only when there is no other. Returns t => [x, y].
  function route(it: Item, [tx, ty, s]: Place) {
    const q = box(it),
      w = q.w * Math.max(1, s / it.s),
      h = q.h * Math.max(1, s / it.s),
      G = 20,
      nx = Math.floor((PW - w) / G) + 1,
      ny = Math.floor((PH - h) / G) + 1
    const walls = items.filter((o) => o !== it).map((o) => rect(o)),
      hits = (x: number, y: number) =>
        walls.some((b) => cover([x, y, x + w, y + h], b) > 1)
    const near = (x: number, y: number) =>
      Math.max(0, Math.min(nx - 1, Math.round(x / G))) +
      nx * Math.max(0, Math.min(ny - 1, Math.round(y / G)))
    const a = near(it.x, it.y),
      z = near(tx, ty),
      cost = new Array<number>(nx * ny).fill(1e9),
      from: number[] = [],
      open = [a],
      wall: boolean[] = []
    cost[a] = 0
    while (open.length) {
      let b = 0
      for (let n = 1; n < open.length; n++)
        if (cost[open[n]] < cost[open[b]]) b = n
      const c = open.splice(b, 1)[0],
        cx = c % nx,
        cy = (c - cx) / nx
      if (c === z) break
      for (let dx = -1; dx < 2; dx++)
        for (let dy = -1; dy < 2; dy++) {
          const X = cx + dx,
            Y = cy + dy,
            n = X + nx * Y
          if ((!dx && !dy) || X < 0 || Y < 0 || X >= nx || Y >= ny) continue
          const v =
            cost[c] +
            Math.hypot(dx, dy) * ((wall[n] ??= hits(X * G, Y * G)) ? 12 : 1)
          if (v < cost[n] - 1e-6) {
            if (!open.includes(n)) open.push(n)
            cost[n] = v
            from[n] = c
          }
        }
    }
    const way: Point[] = [[tx, ty]]
    for (let c = from[z]; c !== undefined && c !== a; c = from[c])
      way.unshift([(c % nx) * G, Math.floor(c / nx) * G])
    way.unshift([it.x, it.y])
    const free = (p: Point, q: Point) => {
      const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 8)
      for (let i = 1; i < n; i++)
        if (
          hits(p[0] + ((q[0] - p[0]) * i) / n, p[1] + ((q[1] - p[1]) * i) / n)
        )
          return false
      return true
    }
    for (let i = 0; i < way.length - 2; i++)
      for (let j = way.length - 1; j > i + 1; j--)
        if (free(way[i], way[j])) {
          way.splice(i + 1, j - i - 1)
          break
        }
    const legs = way
        .slice(1)
        .map((p, i) => Math.hypot(p[0] - way[i][0], p[1] - way[i][1])),
      long = legs.reduce((a, b) => a + b, 0) || 1
    const at = (t: number): Point => {
      let d = t * long,
        i = 0
      while (i < legs.length - 1 && d > legs[i]) d -= legs[i++]
      const f = legs[i] ? Math.min(1, d / legs[i]) : 1
      return [
        way[i][0] + (way[i + 1][0] - way[i][0]) * f,
        way[i][1] + (way[i + 1][1] - way[i][1]) * f,
      ]
    }
    return { at, long: long * k }
  }
  type TrickName = "whistle" | "steps" | "decoy" | "passing"
  interface Trick {
    /** Length of the trick, from the distance to cover. */
    ms: (distance: number) => number
    /** How far the button is at time t. */
    go: (t: number) => number
    /** Where he is, from the time, the button and the clock. */
    him: (t: number, button: Point, now: number) => Point
    first?: () => Promise<boolean>
    start?: () => void
    past?: boolean
  }
  const clampTo = (v: number, a: number, b: number) =>
      Math.max(a, Math.min(b, v)),
    soft = (t: number) => t * t * (3 - 2 * t)
  const whistle = () =>
    [
      [1175, 1320, 0.16],
      [1320, 1175, 0.14],
      [1568, 1540, 0.3],
      [1175, 1320, 0.16],
      [990, 1175, 0.34],
    ].reduce((d, [a, b, l]) => {
      setTimeout(() => {
        if (sneaking) tone(a, b, l, 0.035)
      }, d)
      return d + l * 1000 + 70
    }, 0)
  // His ways of doing it. Each says how long it takes, how far the button is at time t, and where he is meanwhile.
  const TRICKS: Record<
    TrickName,
    (distance: number, it: Item, to: Place) => Trick
  > = {
    // Strolls along with it, whistling.
    whistle: () => ({
      ms: (d) => clampTo(d * 9, 2800, 5600),
      go: soft,
      start() {
        say(turn("whistle", lines.whistle), 6000)
        whistle()
      },
      him: (t, [x, y], n) => [
        x + Math.sin(n / 260) * 5,
        y + Math.cos(n / 340) * 4,
      ],
    }),
    // A few steps at a time, looking elsewhere in between.
    steps: (d) => {
      const n = clampTo(Math.round(d / 80), 3, 6),
        out = (t: number) => {
          const f = (t * n) % 1
          return t < 1 && f > 0.4 ? Math.sin(((f - 0.4) / 0.6) * Math.PI) : 0
        }
      return {
        ms: () => n * 1000,
        go: (t) =>
          t >= 1
            ? 1
            : (Math.floor(t * n) + soft(Math.min(1, ((t * n) % 1) / 0.4))) / n,
        him: (t, [x, y]) => [
          x + (Math.floor(t * n) % 2 ? -1 : 1) * out(t) * 70,
          y - out(t) * 46,
        ],
      }
    },
    // Fusses over another block while the button drifts on its own.
    decoy: (d, it, to) => {
      const o = items
        .filter((o) => o !== it && !mine(o) && o.e !== under)
        .sort(
          (a, b) =>
            Math.hypot(b.x - to[0], b.y - to[1]) -
            Math.hypot(a.x - to[0], a.y - to[1])
        )[0]
      if (!o) return TRICKS.whistle(d, it, to)
      return {
        first: () => glide(...mid(o)),
        ms: (d) => clampTo(d * 11, 3200, 6000),
        go: soft,
        start() {
          hold(o)
          say(turn("busy", lines.busy), 5000)
        },
        him: (t, p, n) => {
          const [x, y] = mid(o)
          return [x + Math.sin(n / 420) * 26, y + Math.sin(n / 290) * 12]
        },
      }
    },
    // Walks past, and the button happens to stay there.
    passing: () => ({
      ms: (d) => clampTo(d * 6, 2200, 4200),
      go: (t) => t,
      him: (t, [x, y]) => [x, y],
      past: true,
    }),
  }
  // Carries the button without looking like it. Stops as soon as the mouse goes elsewhere.
  async function creep(it: Item, to: Place, name: TrickName) {
    const [, , s] = to,
      s0 = it.s,
      q = box(it),
      way = route(it, to),
      trick = TRICKS[name](way.long, it, to),
      end: Rect = [to[0], to[1], to[0] + (q.w * s) / s0, to[1] + (q.h * s) / s0]
    const hand = (it: Item): Point => {
      const q = box(it)
      return [it.x + q.w * 0.7, it.y + q.h * 0.7]
    }
    if (!(await (trick.first ? trick.first() : glide(...hand(it)))) || mine(it))
      return false
    trick.start?.()
    board.prepend(it.e)
    /* under the others, never over them */ const ms = trick.ms(way.long)
    const ok = await new Promise<boolean>((done) => {
      const t0 = performance.now(),
        hx = px,
        hy = py,
        f = (n: number) => {
          if (dead) return
          if (mine(it) || drag || !lazy || !inside(pointed(), end))
            return done(false)
          const t = clampTo((n - t0) / ms, 0, 1),
            u = trick.go(t)
          ;[it.x, it.y] = way.at(u)
          it.s = s0 + (s - s0) * u
          put(it)
          const [x, y] = trick.him(t, hand(it), n),
            m = Math.min(1, (n - t0) / 300)
          px = hx + (board.offsetLeft + x * k - hx) * m
          py = hy + (board.offsetTop + y * k - hy) * m
          him.style.transform = `translate(${px}px,${py}px)`
          t < 1 ? requestAnimationFrame(f) : done(true)
        }
      requestAnimationFrame(f)
    })
    hold(null)
    said.classList.add("off")
    return ok && (trick.past ? "past" : true)
  }
  // Later, as if someone had just remarked on it.
  const EXCUSES = [...lines.excuses].sort(() => Math.random() - 0.5)
  async function excuse(it: Item) {
    const me = (excuseOn = {})
    excusing = true
    try {
      const t0 = performance.now(),
        at0 = lazy?.t,
        still = () =>
          !dead &&
          excuseOn === me &&
          !asked &&
          !drag &&
          sel !== it &&
          items.includes(it)
      while (
        still() &&
        performance.now() - t0 < 3600 &&
        !(lazy?.t !== at0 && performance.now() - t0 > 1800)
      )
        await wait(150) // sooner if the mouse stirs, never right away
      const all = turn("sneak", EXCUSES)
      for (const l of all) {
        if (!still()) return
        await wait(speak(l) + 250)
      }
    } finally {
      if (excuseOn === me || !excuseOn) excusing = false
    }
  }
  let trick = Math.floor(Math.random() * 4)
  async function sneak(it: Item) {
    let plan = slip(it)
    sneaked = performance.now() - (plan ? 0 : 17000)
    if (!plan) return false
    sneaking = true
    circle(null)
    const X = it.x,
      Y = it.y
    try {
      for (const [o, p] of plan.moves) {
        go(o)
        ;[o.x, o.y, o.s] = p
        put(o)
      }
      if (plan.moves.length) await wait(480)
      const name = (Object.keys(TRICKS) as TrickName[])[trick++ % 4],
        ok = await creep(it, plan.to, name)
      if (ok) {
        under = it.e
        planted = it
        since = sneaked = performance.now()
        sneaking = false
        const [bx, by] = beside(it.e.getBoundingClientRect()),
          x = (bx - board.offsetLeft) / k,
          y = (by - board.offsetTop) / k
        if (ok === "past")
          await move(
            clampTo(x + (x > PW / 2 ? -1 : 1) * PW * 0.35, 20, PW - 60),
            clampTo(y - 90, 20, PH - 60),
            1300,
            null,
            0
          )
        else {
          await wait(500)
          await move(x + 30, y + 36, 1100)
        }
        rest = performance.now() + 7500
        excuse(it)
        return true
      }
      sneaking = false
      if (!mine(it) && Math.hypot(it.x - X, it.y - Y) > 3) {
        say(turn("busted", lines.busted))
        await wait(700)
        if (!mine(it)) await shape(it, ...landing(it))
      } // the mouse left: back to its place
      return true
    } finally {
      sneaking = false
    }
  }
  async function resize() {
    // he pulls the edge to check the small screens, then comes back
    let touched = false
    const watch = () => {
      touched = true
    }
    root.addEventListener("pointerdown", watch, {
      once: true,
      signal: stop.signal,
    })
    const edge = () => {
      px = board.offsetLeft + PW * k
      py = board.offsetTop + (PH * k) / 2
      him.style.transform = `translate(${px}px,${py}px)`
      return !touched && !alert
    }
    if (!(await glide(PW, PH / 2)) || touched) return
    maybe("check", lines.check, 0.5)
    await wait(300)
    if (await stretch(700, 1300, edge)) {
      await wait(1500)
      if (!touched && (await stretch(360, 1300, edge))) {
        await wait(2600)
        if (!touched && !sel) {
          await stretch(1200, 1900, edge)
        }
      }
    }
    root.removeEventListener("pointerdown", watch)
    if (alert && PW !== 1200) owed = true // he was interrupted, he will put the width back
  }
  let last: Item | null = null
  const quiet = (it: Item) =>
    !theirs(it) &&
    it !== last &&
    performance.now() - (it.touched || -1e9) > 5000
  async function nextPage() {
    // one step towards the page he has in mind
    const todo = items.filter((it) => !theirs(it) && !placed(it))
    if (!todo.length) {
      page = (page + 1) % LAYOUTS[mode].length
      maybe("page", lines.page)
      return
    }
    // Items a few pixels away line up by themselves while he carries the big ones.
    const near = (it: Item) => {
      const [x, y, s] = home(it.d)
      return (
        Math.hypot(it.x - x, it.y - y) < 40 && Math.abs(it.s / s - 1) < 0.12
      )
    }
    todo.sort((a, b) => +near(a) - +near(b))
    const open =
      todo.find((it) => it !== last && !blockers(it, home(it.d)).length) ||
      todo.find((it) => !blockers(it, home(it.d)).length)
    if (open) {
      last = open
      await shape(
        open,
        home(open.d),
        todo.filter(
          (it) => it !== open && near(it) && !blockers(it, home(it.d)).length
        )
      )
      return
    }
    // Everything is in the way of something: he carries one, the page makes room around it.
    const it = todo
      .map((o) => [o, inWay(o)] as const)
      .filter((o): o is readonly [Item, Item[]] => !!o[1])
      .sort((a, b) => a[1].length - b[1].length)[0]
    if (!it) {
      page = (page + 1) % LAYOUTS[mode].length
      return tweak()
    } // stuck around something of the visitor's
    last = it[0]
    await shape(it[0], home(it[0].d), it[1])
  }
  async function tweak(on?: Item | null) {
    // a small change that stays readable
    const all = on ? [on] : items.filter(quiet)
    if (!all.length) return
    const it = (last = all[Math.floor(Math.random() * all.length)]),
      tile = it.d.look === "tile"
    if (it.d.id === "career") {
      // he goes through his jobs
      for (let i = 0; i < JOBS.length; i++) {
        const b = it.e.querySelector<HTMLElement>(`[data-job="${i}"]`)
        if (!b || mine(it)) return
        await move(
          it.x + (b.offsetLeft + b.offsetWidth / 2) / k,
          it.y + (b.offsetTop + b.offsetHeight * 0.6) / k,
          i ? 260 : 500,
          null,
          4
        )
        if (mine(it) || asked || strayed()) return career(it, JOBS.length)
        career(it, i)
        await wait(1100)
      }
      if (!mine(it)) career(it, JOBS.length - 1)
      return
    }
    const flat = tile
    if (flat && Math.random() < 0.5) {
      await glide(...mid(it))
      if (mine(it)) return
      hold(it)
      const used = items.map((o) => o.bg),
        c = good(it).filter((o) => !used.includes(o)),
        n = c[Math.floor(Math.random() * c.length)]
      for (const o of [c.find((o) => o !== n), n]) {
        if (!o) continue
        it.bg = o
        it.fg = ink(o)
        put(it)
        await wait(380)
      }
      hold(null)
      return
    }
    const s = it.s
    let to: Place | null = null
    for (const f of [1.22, 1.14, 1.08]) {
      const t: Place = [it.x, it.y, s * f],
        a = rect(it, t)
      if (a[2] < PW - 14 && a[3] < PH - 14 && !blockers(it, t).length) {
        to = t
        break
      }
    }
    if (!to && it.d.look === "cta") return // never smaller, that one
    to ||= [it.x, it.y, s * 0.88]
    if (!(await shape(it, to))) return
    await wait(700)
    if (!theirs(it)) {
      if (silent() && Math.random() < 0.5) say(turn("tweak", lines.tweak))
      await shape(it, [it.x, it.y, s])
    }
  }
  // An item the visitor left where, or how, it cannot be read.
  const strayed = () => {
    const now = performance.now()
    return items.find(
      (o) =>
        o.free &&
        !mine(o) &&
        !((o.stay ?? 0) > now) &&
        now - (o.touched ?? 0) > (o === sel && coding ? 3000 : 1100) &&
        lost(o)
    )
  }
  // Two items on top of each other, and nobody is holding them: whatever the reason, he sorts it out.
  function clash() {
    const now = performance.now(),
      idle_ = (o: Item) =>
        !o.dup &&
        !mine(o) &&
        !((o.stay ?? 0) > now) &&
        !(now - (o.touched ?? -1e9) < 1100),
      all = items.filter(idle_)
    for (const a of all)
      for (const b of all)
        if (
          a !== b &&
          !b.free &&
          cover(rect(a), rect(b)) > 0.1 * Math.min(area(rect(a)), area(rect(b)))
        )
          return a.free ? a : placed(a) ? b : a
  }
  async function live() {
    let n = 0
    while (!dead) {
      await wait(250)
      if (alert && !alert.hot && lazy && performance.now() - lazy.t > 10000)
        relax() // the mouse fell asleep on the button
      if (
        sizing ||
        paused ||
        caught ||
        flying ||
        alert ||
        document.hidden ||
        document.querySelector("dialog[open]")
      )
        continue
      if (asked) {
        const a = asked
        asked = null
        await wait(250)
        await answer(a)
        continue
      }
      if (dropped) {
        // back to what he let go of, unless the visitor took it meanwhile
        const { it, to, at } = dropped
        if (!items.includes(it) || (it.touched ?? 0) > at) {
          dropped = null
          continue
        }
        await wait(500)
        if (alert) continue
        maybe("fetch", lines.fetch, 0.6)
        if (
          (await shape(
            it,
            ...(blockers(it, to).length
              ? landing(it)
              : ([to, []] as [Place, Item[]]))
          )) &&
          dropped?.at === at
        )
          dropped = null
        continue
      }
      const now = performance.now(),
        it = strayed()
      if (it) {
        await putBack(it)
        await wait(250)
        continue
      }
      const c = clash()
      if (c) {
        await shape(c, ...landing(c))
        await wait(200)
        continue
      }
      const pale = now - tinted > 900 && items.find((o) => !mine(o) && weak(o))
      if (pale) {
        await recolor(pale)
        continue
      }
      if (lazy)
        under = itemOf(document.elementFromPoint(lazy.x, lazy.y)) || null // the page may have moved under a still mouse
      shifted(now)
      if (calm || now < rest) continue
      const bait = !proud && canSneak()
      if (bait && (await sneak(bait))) {
        rest = Math.max(rest, performance.now() + 600)
        continue
      }
      if (now - touchedAt > IDLE && (proud || settled())) {
        if (proud < PROUD.length) await admire()
        else if (proud === PROUD.length) {
          proud++
          await pitch(0)
        }
        continue
      }
      if (owed && !sel && now - touchedAt > 2500) {
        owed = false
        await stretch(1200, 1500)
        continue
      }
      n++
      const alone =
        !sel && now - seen > 2500 && !items.some((o) => o.free || o.dup)
      if (n % 7 === 3) await pitch()
      else if (!tall && n % 26 === 6 && alone && PW === 1200) await resize()
      else if (n % 5 === 0)
        await tweak(
          n % 26 === 15
            ? items.find((o) => o.d.id === "career" && !theirs(o))
            : null
        )
      else await nextPage()
      rest = performance.now() + 120 + Math.random() * 480
    }
  }

  // Nobody has touched the page for a while: he finishes what he is doing, steps back and admires it.
  const IDLE = 45000,
    PROUD = [lines.proud.admire, lines.proud.warn, lines.proud.rest]
  let touchedAt = performance.now(),
    proud = 0
  for (const t of ["pointerdown", "keydown"] as const)
    on(
      root,
      t,
      () => {
        touchedAt = performance.now()
        if (proud) {
          proud = 0
          circle(null)
          rest = touchedAt + 3000
          say(turn("dare", lines.dare))
        }
      },
      { capture: true }
    )
  // Teases the visitor, but not too often, and never over something he is already saying.
  let teased = -1e9,
    under: ItemElement | null = null,
    since = 0
  const tease = (key: string, lines: string[], gap = 14000) => {
    const now = performance.now()
    if (
      now - teased < gap ||
      !silent() ||
      !said.classList.contains("off") ||
      sizing ||
      paused ||
      caught ||
      flying ||
      alert
    )
      return
    teased = now
    say(turn(key, lines), 2800)
  }
  on(root, "pointermove", (e) => {
    // the pointer lingers on an item without touching it
    const t = (e.pointerType === "mouse" && !drag && itemOf(e.target)) || null,
      now = performance.now()
    if (t !== under) {
      under = t
      since = now
    } else if (
      t &&
      now - since > 900 &&
      t.it !== sel &&
      t.it.d.id !== "career" &&
      t.it.d.id !== "contact"
    )
      tease("near", lines.near, proud ? 5000 : 22000)
  })
  const settled = () =>
    items.every((it) => theirs(it) || placed(it) || !inWay(it))
  async function admire() {
    if (!silent(5000)) return
    if (!proud) await glide(PW * (tall ? 0.5 : 0.93), PH * (tall ? 0.93 : 0.9))
    if (performance.now() - touchedAt < IDLE || !silent(0)) return
    say(turn(`proud${proud}`, PROUD[proud++]), 4500)
    rest = performance.now() + 9000
  }

  async function draw() {
    drawn = true
    await wait(600)
    if (dead) return
    await born(root.clientWidth / 2 - 50, root.clientHeight * 0.4)
    for (const it of items) {
      if (dead) return
      const q = box(it),
        x = it.x,
        y = it.y,
        x0 = x + (x + q.w / 2 > PW / 2 ? 1 : -1) * (tall ? 200 : 380)
      it.x = x0
      put(it)
      it.e.classList.remove("wait")
      it.e.classList.add("up")
      const [mx, my] = mid(it)
      px = board.offsetLeft + mx * k
      py = board.offsetTop + my * k
      await move(
        mx + x - x0,
        my,
        380,
        (t) => {
          if (mine(it)) return false
          it.x = x0 + (x - x0) * t
          put(it)
        },
        0
      )
      it.e.classList.remove("up")
      noise(0.03, 1900, 0.12)
      await wait(50)
    }
    const m = items.find((i) => i.d.id === "method")
    if (m) await glide(...mid(m))
    say(turn("welcome", lines.welcome), 3600)
    hint.textContent = touch ? t_.hint.touch : t_.hint.mouse
    hint.classList.remove("off")
    setTimeout(() => hint.classList.add("off"), 5000)
    rest = performance.now() + 2600
    live()
  }

  function layout() {
    // the screen decides the first width of the page
    const was = tall
    tall = root.clientWidth / root.clientHeight < 0.9
    if (was !== tall) page = 0
    if (was !== undefined && was !== tall) widen(tall ? 360 : 1200)
    else fit(PW || (tall ? 360 : 1200))
    grip.hidden = tall
    items.forEach(put)
  }
  dye(null)
  layout()
  on(window, "resize", layout)
  items = ITEMS.map(make)
  items.forEach((it) => it.e.classList.add("wait"))
  Promise.all(items.map((it) => it.e.querySelector("img")?.decode())).then(
    () => {
      if (!dead) draw()
    }
  )
  return () => {
    dead = true
    stop.abort()
    root.replaceChildren()
    root.classList.remove("tall", "past")
  }
}
