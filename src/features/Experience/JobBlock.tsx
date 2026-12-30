import { Fragment, useId, useState } from "react"

import { type Job } from "@/content/types"
import { cN } from "@/lib"
import css from "./experience.module.scss"

interface IJobBlockProps {
  job: Job
  labels: Record<"missions" | "role", string>
}

export default function JobBlock({ job, labels }: IJobBlockProps) {
  const { company, title, period, companyDetails, role, missions, before } = job

  return (
    <>
      <h2 className={css.company}>
        {company.split("/").map((part, index) => (
          <Fragment key={part}>
            {index > 0 && (
              <>
                /<wbr />
              </>
            )}
            {part}
          </Fragment>
        ))}
      </h2>

      <p className={css.infos}>
        {title && <strong className={css.job}>{title}</strong>}
        <span>{period}</span>
        {companyDetails && <span>{companyDetails}</span>}
      </p>

      {before && (
        <div className={css.before}>
          <h3>{before.title}</h3>
          <p>{before.period}</p>
        </div>
      )}

      {role ? (
        <Choice role={role} missions={missions} labels={labels} />
      ) : (
        missions.length > 0 && (
          <>
            {/* Folded on mobile, always open on desktop: CSS shows one or the other. */}
            <details className={css.fold}>
              <summary>
                {labels.missions}
                <span className={cN("material-icons", css.chevron)} aria-hidden>
                  expand_more
                </span>
              </summary>
              <Missions missions={missions} />
            </details>
            <div className={css.open}>
              <Missions missions={missions} />
            </div>
          </>
        )
      )}
    </>
  )
}

type Side = "missions" | "role"
const SIDES: Side[] = ["missions", "role"]

/** Two buttons that share one place: only one side is open at a time. */
function Choice({
  role,
  missions,
  labels,
}: Pick<Job, "missions"> &
  Required<Pick<Job, "role">> &
  Pick<IJobBlockProps, "labels">) {
  const [open, setOpen] = useState<Side | null>("role")
  const id = useId()

  return (
    <div
      className={css.choice}
      onKeyDown={({ key }) => key === "Escape" && setOpen(null)}
    >
      <div className={css.sides}>
        {SIDES.map((side) => (
          <button
            key={side}
            type="button"
            aria-expanded={open === side}
            aria-controls={`${id}-${side}`}
            onClick={() => setOpen(open === side ? null : side)}
          >
            <span>{labels[side]}</span>
            <span className={cN("material-icons", css.chevron)} aria-hidden>
              expand_more
            </span>
          </button>
        ))}
      </div>

      <div id={`${id}-missions`} hidden={open !== "missions"}>
        <Missions missions={missions} />
      </div>
      <div id={`${id}-role`} hidden={open !== "role"} className={css.role}>
        {role.map((sentence) => (
          <p key={sentence}>{sentence}</p>
        ))}
      </div>
    </div>
  )
}

const Missions = ({ missions }: Pick<Job, "missions">) => (
  <ul className={css.missions}>
    {missions.map((mission) => (
      <li key={mission}>{mission}</li>
    ))}
  </ul>
)
