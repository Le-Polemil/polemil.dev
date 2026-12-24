import { type ContactLines } from "@/content/types"
import { popArrow } from "@/lib/popArrow"
import { noise, tone } from "@/lib/sound"

/*
 * "He" is Polémil, the cursor of the home page, beside the contact form. He
 * watches: his arrow turns to what the visitor types or points at, and he comes
 * level with it. He gives advice on what is written, and makes room in the
 * message box when it fills up.
 *
 * On a computer he stands on the right edge of the card. On smaller screens he
 * keeps to a strip above it, which stays in sight. Everything moves outside
 * React, at each frame.
 */

type Field = HTMLInputElement | HTMLTextAreaElement
type Point = [x: number, y: number]
type Timer = ReturnType<typeof setTimeout>

interface CompanionOptions {
  /** Holds the form, or the thanks that replace it. */
  root: HTMLElement
  /** The place he moves in, and himself: an `svg`, a `span` and a `p`. */
  strip: HTMLElement
  him: HTMLElement
  lines: ContactLines
  /** What he says first. */
  welcome: "welcome" | "sent" | "again"
  /** Time for the page to slide in. */
  delay: number
}

/** Direction of the arrow when it is not turned. */
const ARROW_ANGLE = Math.atan2(-8, -7)
/** How long the name is, with the arrow. */
const WIDTH = 100
const MAX_ROWS = 14

const MAIL_DOMAINS =
  "gmail.com hotmail.com hotmail.fr outlook.com outlook.fr yahoo.com yahoo.fr icloud.com orange.fr free.fr laposte.net wanadoo.fr proton.me yandex.ru mail.ru mail.com ymail.com".split(
    " "
  )
const JOB =
  /\b(poste|cdi|cdd|recrut|offre|job|position|hiring|role)|ваканс|должност/i
const PROJECT =
  /\b(projet|project|site|appli|app\b|website)|проект|сайт|приложен/i
const WHEN =
  /\d|\b(janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre|semaine|mois|january|february|march|april|may|june|july|august|september|october|november|december|week|month)|недел|месяц/i

const isField = (target: unknown): target is Field =>
  target instanceof HTMLTextAreaElement ||
  (target instanceof HTMLInputElement && target.type !== "hidden")

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value))

/** One letter added, missing, wrong, or swapped with the next one. */
function isOneSlipAway(a: string, b: string) {
  if (a === b || Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (a[i] === b[i] && i < a.length) i++
  const rest = (text: string, from: number) => text.slice(from)
  return (
    rest(a, i + 1) === rest(b, i + 1) ||
    rest(a, i + 1) === rest(b, i) ||
    rest(a, i) === rest(b, i + 1) ||
    (a[i] === b[i + 1] &&
      a[i + 1] === b[i] &&
      rest(a, i + 2) === rest(b, i + 2))
  )
}

/** The address the visitor probably meant. */
function getMeantEmail(email: string) {
  const [name, domain = ""] = email.trim().toLowerCase().split("@")
  if (!name || MAIL_DOMAINS.includes(domain)) return undefined
  const meant = MAIL_DOMAINS.find((known) => isOneSlipAway(domain, known))
  return meant && `${name}@${meant}`
}

/** Where the text cursor of a field is, on the screen. */
function getCaret(field: Field): Point {
  const style = getComputedStyle(field)
  const box = field.getBoundingClientRect()
  const copy = document.createElement("div")
  for (const property of [
    "font",
    "letterSpacing",
    "padding",
    "border",
    "boxSizing",
  ] as const) {
    copy.style[property] = style[property]
  }
  const isArea = field instanceof HTMLTextAreaElement
  copy.style.cssText += `;position:fixed;visibility:hidden;top:0;left:0;white-space:${
    isArea ? "pre-wrap" : "pre"
  };overflow-wrap:break-word;${isArea ? `width:${box.width}px` : ""}`
  // E-mail fields do not tell where their cursor is.
  copy.textContent = field.value.slice(0, field.selectionStart ?? undefined)
  const mark = document.createElement("span")
  mark.textContent = "|"
  copy.append(mark)
  document.body.append(copy)
  const { offsetLeft, offsetTop, offsetHeight } = mark
  copy.remove()
  return [
    box.left + Math.min(offsetLeft, box.width - 12),
    box.top +
      clamp(
        offsetTop - field.scrollTop + offsetHeight / 2,
        12,
        box.height - 12
      ),
  ]
}

export default function createCompanion({
  root,
  strip,
  him,
  lines,
  welcome,
  delay,
}: CompanionOptions) {
  const arrow = him.querySelector("svg")!
  const bubble = him.querySelector("p")!
  const scroller = root.closest("main") ?? document.documentElement
  const form = root.querySelector("form")
  const card = form ?? (root.lastElementChild as HTMLElement)
  const message = form?.querySelector("textarea")
  const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches
  const isWide = matchMedia("(min-width: 1024px)")
  const listeners = new AbortController()
  const { signal } = listeners

  const getField = (name: string) =>
    form?.querySelector<HTMLInputElement>(`[name=${name}]`)
  const getValue = (name: string) => getField(name)?.value.trim() ?? ""
  const wait = (ms: number) =>
    new Promise<void>((resolve) => setTimeout(resolve, isCalm ? 0 : ms))

  // ---------- speech ----------
  const turns = new Map<string[], number>()
  let hush: Timer
  let talkEnd = 0

  function say(list: string[], name = "") {
    if (signal.aborted) return
    // The first sentence is drawn, the others follow: never the same twice in a row.
    const turn = turns.get(list) ?? Math.floor(Math.random() * list.length)
    turns.set(list, turn + 1)
    const text = list[turn % list.length].replace("{name}", () => name)
    const duration = Math.max(3800, 1500 + text.length * 55)
    bubble.textContent = text
    bubble.dataset.on = "true"
    talkEnd = performance.now() + duration
    clearTimeout(hush)
    hush = setTimeout(() => (bubble.dataset.on = "false"), duration)
  }
  const isTalking = () => performance.now() < talkEnd

  /** For what can wait: only after a silence, and once per page. */
  const told = new Set<string[]>()
  function mention(list: string[], name?: string) {
    if (!isHere || told.has(list) || performance.now() < talkEnd + 1200) {
      return false
    }
    told.add(list)
    say(list, name)
    return true
  }

  // ---------- body ----------
  let isHere = false
  let [x, y] = [0, 0]
  let [speedX, speedY] = [0, 0]
  let angle = 0
  /** Where the visitor's mouse is, and since when. */
  let mouse: Point | undefined
  let mouseAt = -Infinity
  let typedAt = -Infinity
  let activeAt = performance.now()
  /** The field being filled. */
  let field: Field | undefined
  let caret: Point | undefined
  /** Something he goes to see by himself. */
  let interest: HTMLElement | undefined
  /** Set while he pulls the message box. */
  let grip: (() => Point) | undefined

  const hop = (strength = 230) => {
    if (!isCalm) speedY -= strength
  }

  /** Where he wants to be, on the screen. */
  function getGoal(): Point {
    if (grip) return grip()
    const now = performance.now()
    const isPointing = mouse && now - mouseAt < 4000
    const isTyping = now - typedAt < 2500
    const place = strip.getBoundingClientRect()

    if (!isWide.matches) {
      // Room for the bubble on his right, otherwise above what the visitor looks at.
      const from = caret ?? interestPoint()
      const goal = isTalking() || !from ? 0 : from[0] - place.left - 40
      const [left, right] = [
        parseFloat(getComputedStyle(strip).paddingLeft),
        parseFloat(getComputedStyle(strip).paddingRight),
      ]
      return [
        place.left + clamp(goal, left, place.width - right - WIDTH),
        place.top + 10,
      ]
    }

    const box = card.getBoundingClientRect()
    const view = scroller.getBoundingClientRect()
    let level = box.top + 64
    if (isTyping && caret) level = caret[1]
    else if (isPointing) level = mouse![1]
    else if (interest) level = interestPoint()![1]
    else if (caret) level = caret[1]
    return [
      box.right - 26,
      clamp(
        level - 8,
        Math.max(box.top, view.top) + 14,
        Math.min(box.bottom, view.bottom) - 56
      ),
    ]
  }

  function interestPoint(): Point | undefined {
    if (!interest) return undefined
    const box = interest.getBoundingClientRect()
    return [box.left + box.width / 2, box.top + Math.min(box.height / 2, 28)]
  }

  /** What he looks at, on the screen. */
  function getSight(): Point | undefined {
    const now = performance.now()
    if (grip) return undefined
    if (caret && now - typedAt < 2500) return caret
    if (mouse && now - mouseAt < 4000) return mouse
    return interestPoint() ?? caret
  }

  let last = 0
  let request = 0
  function live(now: number) {
    request = requestAnimationFrame(live)
    const dt = Math.min(0.032, (now - (last || now)) / 1000)
    last = now

    const place = strip.getBoundingClientRect()
    const [goalX, goalY] = getGoal()
    const [toX, toY] = [goalX - place.left, goalY - place.top]
    if (isCalm || !isHere) {
      ;[x, y] = [toX, toY]
    } else {
      // A spring, a bit loose: he arrives, goes too far, comes back.
      const [pull, drag] = grip ? [420, 38] : [90, 14]
      speedX += ((toX - x) * pull - speedX * drag) * dt
      speedY += ((toY - y) * pull - speedY * drag) * dt
      x += speedX * dt
      y += speedY * dt
    }

    const breath = isCalm || !isHere ? 0 : Math.sin(now / 620) * 2.2
    him.style.translate = `${x.toFixed(1)}px ${(y + breath).toFixed(1)}px`

    if (!isCalm && isHere) {
      const sight = getSight()
      let aim = 0
      if (sight) {
        const [dx, dy] = [
          sight[0] - place.left - x - 10,
          sight[1] - place.top - y - 10,
        ]
        if (Math.hypot(dx, dy) > 18) aim = Math.atan2(dy, dx) - ARROW_ANGLE
      }
      const gap = Math.atan2(Math.sin(aim - angle), Math.cos(aim - angle))
      angle += gap * (1 - Math.exp(-9 * dt))
      arrow.style.rotate = `${angle.toFixed(3)}rad`
    }

    const { bottom } = scroller.getBoundingClientRect()
    bubble.dataset.above = `${
      isWide.matches && place.top + y + 60 + bubble.offsetHeight > bottom
    }`
  }

  // ---------- the message box ----------
  /** The height the message needs, with a spare line. */
  function getNeed(area: HTMLTextAreaElement) {
    const line = parseFloat(getComputedStyle(area).lineHeight) || 24
    const height = area.style.height
    area.style.height = "0"
    const need = area.scrollHeight + (area.offsetHeight - area.clientHeight)
    area.style.height = height
    return { line, need: Math.min(need, MAX_ROWS * line) + line }
  }

  let minHeight = 0
  async function fit() {
    if (!message || grip) return
    if (!minHeight) {
      minHeight = message.offsetHeight
      // Its height would follow late, and be measured wrong.
      message.style.transitionProperty = "border-color"
    }
    const from = message.offsetHeight
    const { scrollTop } = scroller
    const { line, need } = getNeed(message)
    scroller.scrollTop = scrollTop // measuring moved the page
    const to = Math.max(minHeight, need)
    // Full, or at least three lines too many.
    const isGrowing = to > from + 2
    if (!isGrowing && from - to < 3 * line) return

    if (isCalm || !isHere) {
      message.style.height = `${to}px`
      return
    }

    // He takes the bottom edge, pulls, and lets go.
    grip = () => {
      const box = message.getBoundingClientRect()
      return [
        isWide.matches ? box.right - 14 : box.left + box.width / 2,
        box.bottom - 12,
      ]
    }
    him.dataset.grabbing = "true"
    await wait(330)
    if (signal.aborted) return
    noise(0.12, 900, 0.08)
    const start = performance.now()
    await new Promise<void>((resolve) => {
      const pull = (now: number) => {
        const t = clamp((now - start) / 420, 0, 1)
        const eased = 1 - (1 - t) ** 3
        message.style.height = `${from + (to - from) * eased}px`
        if (t < 1 && !signal.aborted) requestAnimationFrame(pull)
        else resolve()
      }
      requestAnimationFrame(pull)
    })
    await wait(160)
    grip = undefined
    him.dataset.grabbing = "false"
    if (field) caret = getCaret(field)
    setTimeout(() => mention(isGrowing ? lines.grow : lines.shrink), 500)
    void fit() // the visitor may have typed meanwhile
  }

  // ---------- what the visitor does ----------
  const on = <Type extends keyof HTMLElementEventMap>(
    target: HTMLElement,
    type: Type,
    listener: (event: HTMLElementEventMap[Type]) => void,
    options?: AddEventListenerOptions
  ) =>
    target.addEventListener(type, listener as EventListener, {
      signal,
      ...options,
    })

  let isRefused = false
  on(root, "focusin", ({ target }) => {
    if (!isField(target)) return
    field = target
    interest = undefined
    caret = getCaret(target)
    activeAt = performance.now()
    if (isRefused || !isHere) return // he is saying what is missing
    if (target.name === "email" && !target.value && !getValue("phone")) {
      const name = getValue("firstname")
      if (name) say(lines.emailTo, name.slice(0, 24))
      else say(lines.email)
    }
    if (target.name === "phone" && !target.value) {
      say(getValue("email") ? lines.phoneToo : lines.phone)
    }
    if (target.name === "message" && !target.value) say(lines.message)
  })

  on(root, "focusout", ({ target }) => {
    if (!isField(target)) return
    field = caret = undefined
    if (!target.value.trim()) return
    // After the field that takes the focus has had its say.
    setTimeout(() => {
      if (target.name === "email") {
        const meant = getMeantEmail(target.value)
        if (!target.validity.valid) say(lines.badEmail)
        else if (meant) say(lines.typo, meant)
      }
      if (target.name === "phone") {
        if (!target.validity.valid) say(lines.badPhone)
        else if (!getValue("email")) mention(lines.phoneOnly)
      }
    })
  })

  let pause: Timer
  let longest = 0
  on(root, "input", ({ target }) => {
    if (!isField(target)) return
    field = target
    caret = getCaret(target)
    typedAt = activeAt = performance.now()
    // He nods along.
    if (!isCalm && !grip) speedY += 26
    clearTimeout(pause)
    if (target !== message) return

    void fit()
    const text = target.value.trim()
    longest = Math.max(longest, text.length)
    if (longest > 60 && text.length < longest / 3) {
      longest = text.length
      mention(lines.erased)
    }
    pause = setTimeout(() => advise(text), 1600)
  })

  /** On a pause in the message: what it still lacks. */
  function advise(text: string) {
    const silence = talkEnd + 1300 - performance.now()
    if (silence > 0) {
      pause = setTimeout(() => advise(text), silence)
      return
    }
    if (text.length < 15) {
      mention(lines.short)
      return
    }
    if (JOB.test(text) && mention(lines.job)) return
    if (PROJECT.test(text) && mention(lines.project)) return
    if (!WHEN.test(text) && mention(lines.when)) return
    if (text.length > 60) mention(lines.long)
  }

  // Fired on every wrong field, in order: the browser shows the first one.
  on(
    root,
    "invalid",
    ({ target }) => {
      if (isRefused || !isField(target)) return
      isRefused = true
      setTimeout(() => (isRefused = false), 100)
      clearTimeout(pause)
      interest = target
      mouseAt = -Infinity
      hop()
      const { missing } = lines
      if (target.name === "email" && target.value) say(lines.badEmail)
      else if (target.name === "phone") say(lines.badPhone)
      else if (target.name in missing) {
        say(missing[target.name as keyof typeof missing])
      }
    },
    { capture: true }
  )

  on(scroller, "pointermove", ({ pointerType, clientX, clientY }) => {
    if (pointerType !== "mouse") return
    mouse = [clientX, clientY]
    mouseAt = activeAt = performance.now()
    interest = undefined
  })
  on(scroller, "pointerover", ({ target, pointerType }) => {
    if (pointerType !== "mouse" || !isHere) return
    const button = (target as Element).closest("button")
    if (!button) return
    if (button.type === "submit") {
      const wrong = form?.querySelector<Field>("input:invalid,textarea:invalid")
      if (!wrong) {
        if (mention(lines.ready)) hop()
      } else if (mention(lines.notYet)) {
        interest = wrong
        mouseAt = -Infinity
      }
    } else if (button.dataset.helper === "copy") mention(lines.copy)
    else if (button.dataset.helper === "close") mention(lines.leave)
  })

  // ---------- nobody moves ----------
  let nextIdea = 0
  const idle = setInterval(() => {
    const now = performance.now()
    if (isCalm || !isHere || grip || document.hidden) return
    if (now - activeAt < 5000 || now < nextIdea) return
    nextIdea = now + 2600 + Math.random() * 2600
    const others = Array.from(
      root.querySelectorAll<Field>(
        "input:not([tabindex='-1']):placeholder-shown,textarea:placeholder-shown"
      )
    ).filter((other) => other !== interest)
    const turn = Math.random()
    if (turn < 0.55 && others.length) {
      // He shows a field that is still empty.
      interest = others[Math.floor(Math.random() * others.length)]
      setTimeout(() => {
        if (!isCalm && !grip) speedX -= 170
      }, 750)
    } else if (turn < 0.8) hop(170)
    else interest = undefined
  }, 400)

  // ---------- entrance ----------
  request = requestAnimationFrame(live)
  const entrance = setTimeout(
    async () => {
      him.dataset.state = "popping"
      await popArrow(arrow, {
        onBreath: () => noise(0.13, 700, 0.06),
        onBurst: () => {
          noise(0.07, 1800, 0.5)
          tone(520, 90, 0.09, 0.2, "triangle")
        },
      })
      if (signal.aborted) return
      him.dataset.state = "here"
      isHere = true
      nextIdea = performance.now() + 5000
      // Unless a wrong field already made him talk.
      if (!turns.size) say(lines[welcome])
      if (welcome === "sent") hop(300)
    },
    isCalm ? 0 : delay
  )

  return {
    say,
    destroy() {
      listeners.abort()
      cancelAnimationFrame(request)
      clearInterval(idle)
      for (const timer of [hush!, pause!, entrance]) clearTimeout(timer)
    },
  }
}
