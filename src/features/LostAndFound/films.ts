/** The objects on the shelves, one per page of the site. */
export type Thing = "mirror" | "tools" | "book" | "case" | "boat" | "mail"

/** The one that stands for each entry of the menu. */
export const THINGS: Record<string, Thing> = {
  profile: "mirror",
  stack: "tools",
  workflow: "book",
  experiences: "case",
  projects: "boat",
  contact: "mail",
}

/** How long the film of an object lasts, in milliseconds: see the styles. */
const FILMS = {
  tools: 2190,
  mail: 8000,
  boat: 2270,
  // The strap of the suitcase gives way once. Later on, it only knocks.
  snap: 4650,
  knock: 1920,
  // The page of the book goes one way, then back.
  over: 400,
  back: 400,
}

/** Before the first film, then from one film to the next. */
const FIRST_MS = 5000
const REST_MS = 10000
/** The pointer has to stay on an object: sweeping across starts nothing. */
const DWELL_MS = 300
/** After a film, no object answers the pointer for a while. */
const QUIET_MS = 5000

/**
 * What the mirror shows: [drawing, milliseconds]. Drawing 0 is the visitor,
 * 1 to 3 the glint that brings Grishka, 4 to 17 Grishka, 18 to 20 the glint
 * that takes her away.
 */
type Scene = Array<[drawing: number, ms: number]>

// prettier-ignore
const VISIT: Scene = [
  [1, 100], [2, 100], [3, 130],
  [4, 1100], [5, 140], [4, 900], [6, 380], [4, 500], [7, 1100], [8, 1000],
  [9, 700], [10, 950], [11, 450], [17, 700], [12, 1000], [13, 800], [14, 800],
  [15, 1200], [14, 300], [16, 900], [17, 600],
  [18, 100], [19, 100], [20, 130],
]
const CAUGHT: Scene = [
  [7, 700],
  [18, 100],
  [19, 100],
  [20, 130],
]
/** The drawing of Grishka for visitors who asked for fewer animations. */
const STILL = 17

export const MIRROR_DRAWINGS = 21
export const isDog = (drawing: number) => drawing > 3 && drawing < 18

export interface ShelfState {
  film?: keyof typeof FILMS
  /** The drawing in the mirror. */
  mirror: number
  /** The suitcase is open for good, once its strap has given way. */
  isUndone: boolean
  /** The page of the book is on the left. */
  isTurned: boolean
}

export const AT_REST: ShelfState = {
  mirror: 0,
  isUndone: false,
  isTurned: false,
}

function shuffle<Item>(items: Item[]) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[items[i], items[j]] = [items[j], items[i]]
  }
  return items
}

/** Plays the films of the objects: never two at once. */
export default function createFilms(
  isStill: boolean,
  onChange: (state: ShelfState) => void
) {
  let state = AT_REST
  let playing: Thing | undefined
  let last: Thing | undefined
  /** The object under the pointer, once it has stayed there. */
  let wanted: Thing | undefined
  let freeAt = 0
  let round: Thing[] = []

  let pause: ReturnType<typeof setTimeout>
  let dwell: ReturnType<typeof setTimeout>
  let film: ReturnType<typeof setTimeout>

  function update(change: Partial<ShelfState>) {
    state = { ...state, ...change }
    onChange(state)
  }

  function rest(ms: number) {
    clearTimeout(pause)
    pause = setTimeout(playNext, ms)
  }

  /** Every object once, in a new order each time. */
  function getRound(): Thing[] {
    if (isStill) return ["mirror"]
    const others: Thing[] = ["tools", "book", "mirror", "mail", "boat"]
    // The strap holds for a while: the first time, the suitcase comes last.
    const all: Thing[] = state.isUndone
      ? shuffle([...others, "case"])
      : [...shuffle(others), "case"]
    return all[0] === last ? [...all.slice(1), all[0]] : all
  }

  function playNext() {
    if (document.hidden) return rest(REST_MS)
    if (!round.length) round = getRound()
    play(round.shift())
  }

  function play(thing?: Thing) {
    if (!thing || playing || (isStill && thing !== "mirror")) return
    clearTimeout(pause)
    leave()
    playing = last = thing

    if (thing === "mirror") return playMirror(VISIT)
    if (thing === "case") {
      update({ film: state.isUndone ? "knock" : "snap", isUndone: true })
    } else if (thing === "book") {
      update({
        film: state.isTurned ? "back" : "over",
        isTurned: !state.isTurned,
      })
    } else update({ film: thing })
    film = setTimeout(finish, FILMS[state.film!])
  }

  function playMirror([shot, ...others]: Scene) {
    clearTimeout(film)
    if (!shot) {
      update({ mirror: 0 })
      return finish()
    }
    const [drawing, ms] = shot
    const shown = !isStill ? drawing : isDog(drawing) ? STILL : 0
    if (shown !== state.mirror) update({ mirror: shown })
    film = setTimeout(() => playMirror(others), ms)
  }

  function finish() {
    playing = undefined
    freeAt = performance.now() + QUIET_MS
    update({ film: undefined })
    rest(REST_MS)
    answer()
  }

  /** Plays the object under the pointer, as soon as it is allowed to. */
  function answer() {
    if (!wanted || playing) return
    clearTimeout(dwell)
    dwell = setTimeout(
      () => play(wanted),
      Math.max(0, freeAt - performance.now())
    )
  }

  function leave() {
    clearTimeout(dwell)
    wanted = undefined
  }

  return {
    start: () => rest(FIRST_MS),
    /** The pointer, or the keyboard, is on an object. */
    enter(thing: Thing) {
      leave()
      // Grishka comes when she pleases.
      if (thing === "mirror") return
      dwell = setTimeout(() => {
        wanted = thing
        answer()
      }, DWELL_MS)
    },
    leave,
    /** Grishka is caught: she has a last look, and goes. */
    catchDog() {
      if (playing === "mirror") playMirror(CAUGHT)
    },
    stop() {
      clearTimeout(pause)
      clearTimeout(dwell)
      clearTimeout(film)
    },
  }
}
