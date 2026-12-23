import { BLOCKS_ANIM_MS, PAGE_ANIM_MS } from "@/constants"

export function animate({ transition, ...variants }: any = {}) {
  return {
    initial: "initial",
    animate: "animate",
    exit: "exit",
    variants,
    transition,
  }
}

/** Exit of a page: it stays in place until the next one covers it. */
export const stay = {
  x: "0%",
  y: "0%",
  transition: { delay: BLOCKS_ANIM_MS / 1000, duration: 0 },
}

export const appearFromTop = {
  initial: { y: "-100%", x: "0%" },
  animate: {
    y: "0%",
    x: "0%",
    transition: { duration: PAGE_ANIM_MS / 1000, ease: "easeOut" },
  },
  exit: stay,
}

export const appearFromBottom = {
  initial: { y: "100%", x: "0%" },
  animate: {
    y: "0%",
    x: "0%",
    transition: { duration: PAGE_ANIM_MS / 1000, ease: "easeOut" },
  },
  exit: stay,
}

export const appearFromLeft = {
  initial: { x: "-100%", y: "0%" },
  animate: {
    x: "0%",
    y: "0%",
    transition: { duration: PAGE_ANIM_MS / 1000, ease: "easeOut" },
  },
  exit: stay,
}

export const appearFromRight = {
  initial: { x: "100%", y: "0%" },
  animate: {
    x: "0%",
    y: "0%",
    transition: { duration: PAGE_ANIM_MS / 1000, ease: "easeOut" },
  },
  exit: stay,
}

export const fadeInItem = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 1 } },
}

export const fadeInItemRapid = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.25 } },
}

export const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
}

export const delayedContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      delayChildren: 2,
      staggerChildren: 0.15,
    },
  },
}

export const item = {
  hidden: { y: "-100%", opacity: 0 },
  show: { y: "0%", opacity: 1, transition: { duration: 0.15 } },
}
