import { type CSSProperties, useRef } from "react"

import { type Pages } from "@/content/types"
import { useEasterEggs } from "@/features/EasterEggs"
import { cN } from "@/lib"
import Step from "./Step"
import css from "./workflow.module.scss"

/**
 * @design https://claude.ai/artifact/4nNrae4B8PibTDkFpiUBQ1#BlocsTravail.dc.html
 */
export default function Workflow({ page }: { page: Pages["workflow"] }) {
  const { label, title, harness, expertise, tools, diagram, me, ai } = page
  const steps = Object.entries(page.steps)
  const longestLine = Math.max(...title.map((line) => line.length))

  // Clicking the steps in their order brings out a dog.
  const { reveal } = useEasterEggs()
  const nextStep = useRef(0)
  function follow(index: number) {
    nextStep.current =
      index === nextStep.current ? index + 1 : index === 0 ? 1 : 0
    if (nextStep.current < steps.length) return
    nextStep.current = 0
    reveal("steps")
  }

  return (
    <main className={css.main}>
      <div
        className={cN(css.block, css.title)}
        style={{ "--chars": longestLine } as CSSProperties}
      >
        <p className={css.label}>{label}</p>
        <h1>
          {title.map((line) => (
            <span key={line}>{line} </span>
          ))}
        </h1>
      </div>

      <section aria-label={diagram} className={cN(css.block, css.diagram)}>
        <ol className={css.steps}>
          {steps.map(([key, step], index) => (
            <Step
              key={key}
              step={step}
              index={index}
              isLast={index === steps.length - 1}
              labels={{ me, ai }}
              onClick={() => follow(index)}
            />
          ))}
        </ol>
      </section>

      <section className={cN(css.block, css.harness)}>
        <h2>{harness.title}</h2>
        <p>{harness.text}</p>
      </section>

      <section className={cN(css.block, css.expertise)}>
        <h2>{expertise.title}</h2>
        <p>{expertise.text}</p>
      </section>

      <section className={cN(css.block, css.tools)}>
        <h2>{tools.title}</h2>
        <ul>
          {tools.list.map((tool) => (
            <li key={tool}>{tool}</li>
          ))}
        </ul>
      </section>
    </main>
  )
}
