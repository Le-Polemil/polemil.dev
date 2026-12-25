import { type MouseEvent } from "react"

import { type Education } from "@/content/types"
import { useEasterEggs } from "@/features/EasterEggs"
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

/** Watermark, in a single grey. A click throws it in the air. */
const GraduationCap = () => {
  const { reveal } = useEasterEggs()

  function toss({ currentTarget }: MouseEvent<SVGElement>) {
    reveal("cap")
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    currentTarget.animate(
      [
        { translate: "0 0", easing: "ease-out" },
        { translate: "0 -60%", rotate: "174deg", easing: "ease-in" },
        { translate: "0 0", rotate: "354deg" },
      ],
      900
    )
  }

  return (
    <svg
      viewBox="0 0 400 250"
      className={css.cap}
      aria-hidden="true"
      onClick={toss}
    >
      <path
        d="M200 20 390 95 200 170 10 95ZM85 136 200 181.4 315 136V196L200 241 85 196ZM347.5 120.5 352.5 118.5V186L361 228H339L347.5 186Z"
        fill="#eae8e6"
      />
      <path d="M200 95 350 111.5" stroke="#fafaf9" strokeWidth="4" />
    </svg>
  )
}
