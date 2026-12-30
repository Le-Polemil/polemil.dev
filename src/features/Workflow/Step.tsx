import { type CSSProperties } from "react"

import SVG from "@/components/svg"
import { type WorkflowStep } from "@/content/types"
import { cN } from "@/lib"
import css from "./workflow.module.scss"

interface IStepProps {
  step: WorkflowStep
  index: number
  isLast: boolean
  labels: Record<"me" | "ai" | "reviewed", string>
}

const ICONS = { me: SVG.UserRound, ai: SVG.Bot }

// Beyond this, a title takes two lines on desktop, in a smaller size.
const SHORT_TITLE = 12

export default function Step({ step, index, isLast, labels }: IStepProps) {
  const { who, title, text } = step
  const isByAi = !who.includes("me")

  return (
    <li
      className={cN(css.step, isByAi && css.byAi)}
      style={{ "--i": index } as CSSProperties}
    >
      <div className={css.who}>
        <span className={css.number}>{index + 1}</span>
        {!isByAi && (
          <p>
            {who.map((key) => {
              const Icon = ICONS[key]
              return <Icon key={key} size="1.53em" className={css[key]} />
            })}
            {/* With both icons, there is no room left, and the text says it. */}
            <span className={cN(who.length > 1 && "sr-only")}>
              {who.map((key) => labels[key]).join(", ")}
            </span>
          </p>
        )}
      </div>

      <div>
        <h2 className={cN(title.length > SHORT_TITLE && css.long)}>{title}</h2>
        <p>{text}</p>
      </div>

      {isByAi && (
        <p className={css.reviewed}>
          <ICONS.ai size="1.53em" />
          {labels.reviewed}
        </p>
      )}

      {!isLast && (
        <svg viewBox="0 0 44 28" className={css.arrow} aria-hidden="true">
          <path d="M3 14h36M28 3l12 11-12 11" />
        </svg>
      )}
    </li>
  )
}
