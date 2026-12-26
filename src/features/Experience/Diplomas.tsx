import { type MouseEvent, useRef } from "react"

import { type Education } from "@/content/types"
import { useEasterEggs } from "@/features/EasterEggs"
import { getSize, SEAT } from "@/features/EasterEggs/eggs"
import css from "./experience.module.scss"

interface IDiplomasProps {
  title: string
  educations: Education[]
}

export default function Diplomas({ title, educations }: IDiplomasProps) {
  return (
    <>
      <GraduationCap />
      <h2 className={css.diplomasTitle}>{title}</h2>
      <ul className={css.diplomasList}>
        {educations.map(({ key, diploma, school, city, yearEnd }) => (
          <li key={key}>
            <h3 className={css.diploma}>{diploma}</h3>
            <p>
              {school} {city}, {yearEnd}
            </p>
          </li>
        ))}
      </ul>
    </>
  )
}

/** Milliseconds: the cap goes up, then comes back down. */
const FLIGHT = 1250
/** It comes closer to the visitor in the air, so that it hides the dog. */
const ZOOM = 0.45

/**
 * Watermark, in a single grey. A click throws it in the air, over the block
 * above. When it comes back down, it passes before a dog sitting on the edge.
 */
const GraduationCap = () => {
  const { reveal } = useEasterEggs()
  const seat = useRef<HTMLSpanElement>(null)
  const isFlying = useRef(false)

  function toss({ currentTarget: cap }: MouseEvent<SVGElement>) {
    if (isFlying.current) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return reveal("cap")
    }

    // From the middle of the cap to the middle of the dog, then higher.
    const { top, height } = cap.getBoundingClientRect()
    const size = getSize()
    const edge = seat.current!.getBoundingClientRect().top
    const toDog = top + height / 2 - (edge + size * (SEAT - 0.5))
    const toTop = toDog + size * 0.75

    // The height is a parabola: the cap is before the dog on its way down.
    const passage = (1 + Math.sqrt(1 - toDog / toTop)) / 2
    const frames = Array.from({ length: 41 }, (_, index) => {
      const time = index / 40
      const height = 4 * time * (1 - time)
      const turn = 360 * Math.min(1, time / (passage - 0.08))
      return {
        translate: `0 ${-toTop * height}px`,
        rotate: `${turn - 6}deg`,
        scale: `${1 + ZOOM * Math.min(1, (height * toTop) / toDog)}`,
      }
    })

    // Its block cuts what goes out of it: a copy flies over the page.
    const { width } = getComputedStyle(cap)
    const box = cap.getBoundingClientRect()
    const copy = cap.cloneNode(true) as SVGElement
    Object.assign(copy.style, {
      position: "fixed",
      zIndex: "61", // the dogs are at 60
      left: `${box.left + box.width / 2 - parseFloat(width) / 2}px`,
      top: `${box.top + box.height / 2 - (parseFloat(width) * 250) / 800}px`,
      right: "auto",
      width,
      pointerEvents: "none",
    })
    copy.querySelector("[data-gap]")!.setAttribute("fill", "#fafaf9")
    document.body.append(copy)
    cap.style.visibility = "hidden"
    isFlying.current = true

    const timer = setTimeout(() => reveal("cap"), FLIGHT * passage)
    const land = () => {
      copy.remove()
      cap.style.visibility = ""
      isFlying.current = false
    }
    copy.animate(frames, FLIGHT).finished.then(land, () => {
      clearTimeout(timer)
      land()
    })
  }

  return (
    <>
      <span ref={seat} data-egg="cap" className={css.seat} />
      <svg
        viewBox="0 0 400 250"
        className={css.cap}
        aria-hidden="true"
        onClick={toss}
      >
        {/* In the air, no dog can be seen between the board and the band. */}
        <path
          data-gap
          d="M10 95 200 20 390 95 352 113 315 196 200 241 85 196V126Z"
          fill="none"
        />
        <path
          d="M200 20 390 95 200 170 10 95ZM85 136 200 181.4 315 136V196L200 241 85 196ZM347.5 120.5 352.5 118.5V186L361 228H339L347.5 186Z"
          fill="#eae8e6"
        />
        <path d="M200 95 350 111.5" stroke="#fafaf9" strokeWidth="4" />
      </svg>
    </>
  )
}
