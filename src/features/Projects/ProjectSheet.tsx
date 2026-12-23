import { type KeyboardEvent, useEffect, useRef } from "react"

import { type Project } from "@/content/types"
import { type Labels } from "./ProjectInfos"
import ProjectPreview from "./ProjectPreview"
import css from "./projects.module.scss"
import { getNeighbour } from "./useProjectNavigation"
import useSwipe from "./useSwipe"

interface IProjectSheetProps {
  projects: Project[]
  projectKey: string
  labels: Labels
  onChange: (key: string) => void
  onClose: () => void
}

/** Mobile only: a project in short, over the bottom of the list. */
export default function ProjectSheet({
  projects,
  projectKey,
  labels,
  onChange,
  onClose,
}: IProjectSheetProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const view = useRef<HTMLDivElement>(null)
  const index = projects.findIndex(({ key }) => key === projectKey)

  useEffect(() => {
    dialog.current!.showModal()
    view.current!.querySelector("h2")!.focus({ preventScroll: true })
  }, [])

  const turn = (step: 1 | -1) => {
    onChange(getNeighbour(projects, projectKey, step).key)
    view.current!.scrollTop = 0
    slide(view.current!, `${step * 100}% 0`, "0 0", 300)
  }
  const close = (from = "0 0") =>
    slide(dialog.current!, from, "0 100%", 220).then(() =>
      dialog.current?.close()
    )

  useSwipe({
    element: dialog,
    view,
    onTurn: turn,
    onClose: (offset) => close(`0 ${offset}px`),
  })

  function handleKeyDown(event: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key] as 1 | -1
    if (!step) return
    event.stopPropagation() // Arrows.tsx would leave the page
    turn(step)
  }

  return (
    <dialog
      ref={dialog}
      aria-label={labels.preview}
      className={css.sheet}
      onKeyDown={handleKeyDown}
      onClick={(event) => event.target === dialog.current && close()}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onClose={onClose}
    >
      <div ref={view} className={css.sheetView}>
        <ProjectPreview
          project={projects[index]}
          labels={labels}
          sizes="100vw"
        />
      </div>

      <div className={css.sheetBar}>
        <IconButton
          label={labels.previous}
          icon="arrow_back"
          onClick={() => turn(-1)}
        />
        <span aria-live="polite">
          {index + 1} / {projects.length}
        </span>
        <IconButton
          label={labels.next}
          icon="arrow_forward"
          onClick={() => turn(1)}
        />
        <button type="button" className={css.close} onClick={() => close()}>
          {labels.close}
        </button>
      </div>
    </dialog>
  )
}

interface IIconButtonProps {
  label: string
  icon: string
  onClick: () => void
}

const IconButton = ({ label, icon, onClick }: IIconButtonProps) => (
  <button type="button" aria-label={label} onClick={onClick}>
    <span className="material-icons" aria-hidden>
      {icon}
    </span>
  </button>
)

function slide(element: HTMLElement, from: string, to: string, ms: number) {
  const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  return element
    .animate([{ translate: from }, { translate: to }], {
      duration: isStill ? 0 : ms,
      easing: "cubic-bezier(0.2, 0.75, 0.2, 1)",
    })
    .finished.catch(() => {})
}
