import {
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react"

import { type Pages, type Project } from "@/content/types"
import { cN } from "@/lib"

import SVG from "@/components/svg"
import { Picture } from "./ProjectInfos"
import ProjectLink from "./ProjectLink"
import ProjectSheet from "./ProjectSheet"
import Showcase from "./Showcase"
import css from "./projects.module.scss"
import { type Point, removeStain, spreadStain } from "./stain"

interface IProjectListProps {
  page: Pages["projects"]
  projects: Project[]
  byKey: Record<string, Project>
  /** The project in the showcase. */
  shown: Project
  onShow: (key: string) => void
  /** Called with the project of the sheet. */
  onSee: (key: string) => void
}

const ICONS: Record<string, typeof SVG.Gemstone> = {
  gemstone: SVG.Gemstone,
  penduline: SVG.Penduline,
  pelican: SVG.Pelican,
}

/** Crossing a name on the way to another one does not show it. */
const HOVER_MS = 70

/**
 * On desktop, the names surround a showcase, which follows the pointer. On
 * mobile, the same blocks are stacked and a name opens a sheet.
 */
export default function ProjectList({
  page,
  projects,
  byKey,
  shown,
  onShow,
  onSee,
}: IProjectListProps) {
  const { clients, personal, articles, labels } = page
  const [sheetKey, setSheetKey] = useState<string>()
  const [direction, setDirection] = useState<1 | -1>(1)
  const main = useRef<HTMLElement>(null)
  const pointer = useRef<Point>()
  const timer = useRef(0)
  const stained = useRef(shown.key)

  function show(key: string, from?: Point) {
    if (key === shown.key) return
    const indexOf = (value: string) =>
      projects.findIndex((project) => project.key === value)
    pointer.current = from
    setDirection(indexOf(key) > indexOf(shown.key) ? 1 : -1)
    onShow(key)
  }

  useEffect(() => {
    if (sheetKey) onSee(sheetKey)
  }, [sheetKey, onSee])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  // The background of the chosen name spreads from the pointer.
  useEffect(() => {
    if (stained.current === shown.key) return
    const getStain = (key: string) =>
      main.current!.querySelector<HTMLElement>(
        `[data-name][data-project="${key}"] [data-stain]`
      )
    removeStain(getStain(stained.current))
    spreadStain(getStain(shown.key), pointer.current)
    stained.current = shown.key
  }, [shown.key])

  function handlePointerOver(event: PointerEvent) {
    window.clearTimeout(timer.current)
    const link = (event.target as Element).closest<HTMLElement>("[data-name]")
    if (!link || event.pointerType !== "mouse") return
    const from = { x: event.clientX, y: event.clientY }
    timer.current = window.setTimeout(
      () => show(link.dataset.project!, from),
      HOVER_MS
    )
  }

  const isMobile = () => window.matchMedia("(max-width: 1023.98px)").matches

  function handleNameClick(event: MouseEvent, key: string) {
    const isPlain = !event.metaKey && !event.ctrlKey && !event.shiftKey
    if (!isPlain || !isMobile()) return
    event.preventDefault() // the link would open the page of the project
    setSheetKey(key)
  }

  // Place of a name in the entrance animation, within its family.
  const getPlace = (key: string) =>
    projects
      .filter(({ family }) => family === byKey[key].family)
      .indexOf(byKey[key])

  const renderName = (key: string, label?: string) => {
    const { name, note } = byKey[key]
    const Icon = ICONS[key]
    return (
      <li key={key} style={{ "--n": getPlace(key) } as CSSProperties}>
        <ProjectLink
          projectKey={key}
          data-name
          className={css.name}
          aria-current={key === shown.key ? "true" : undefined}
          aria-label={label && name}
          onClick={(event) => handleNameClick(event, key)}
          onFocus={(event) =>
            event.target.matches(":focus-visible") && !isMobile() && show(key)
          }
        >
          <span data-stain className={css.stain} />
          {Icon && <Icon className={css.icon} />}
          <span data-part="title">{label ?? name}</span>
          {note && <small>{note}</small>}
        </ProjectLink>
      </li>
    )
  }
  const renderNames = (keys: string[], className: string) => (
    <ul className={className}>{keys.map((key) => renderName(key))}</ul>
  )

  const count = (family: Project["family"]) =>
    projects.filter((project) => project.family === family).length
  const first = byKey[clients.large[0]]
  const { apps, versions } = personal

  return (
    <main ref={main} className={css.list} onPointerOver={handlePointerOver}>
      <h1 className="sr-only">{page.heading}</h1>

      <section className={css.clients} aria-label={clients.title}>
        <Block index={0} className={css.clientsTitle}>
          <Heading title={clients.title} count={count("clients")} />
        </Block>
        {/* Mobile only: the first project opens the page with its picture. */}
        <ProjectLink
          projectKey={first.key}
          data-name
          data-preview={first.key}
          className={cN(css.block, css.featured)}
          style={{ "--i": 1 } as CSSProperties}
        >
          <Picture project={first} sizes="(min-width: 1024px) 1px, 100vw" />
          <span className={css.featuredText}>
            <strong data-part="title">{first.name}</strong>
            {first.subTitle}
          </span>
        </ProjectLink>
        <Block index={2} className={css.clientsNames}>
          {renderNames(clients.large, css.large)}
          {renderNames(clients.small, css.small)}
        </Block>
      </section>

      <section className={css.personal} aria-label={personal.title}>
        <Block index={3} className={css.personalFirst}>
          <Heading title={personal.title} count={count("personal")} />
          {renderNames([personal.first], css.first)}
        </Block>
        <Block index={4} className={css.apps}>
          {renderNames([apps.key], css.appsTitle)}
          {renderNames(apps.large, css.appsLarge)}
          {renderNames(apps.small, css.small)}
        </Block>
        <Block index={5} className={css.personalNames}>
          <div className={css.versions} data-egg="versions">
            <span>{versions.title}</span>
            <ul>
              {versions.list.map(({ key, label }) => renderName(key, label))}
            </ul>
          </div>
          {renderNames(personal.medium, css.medium)}
        </Block>
        <Block index={7} className={css.personalSmall}>
          {renderNames(personal.small, css.small)}
        </Block>
      </section>

      <section className={css.articles} aria-label={articles.title}>
        <Block index={6}>
          <Heading title={articles.title} count={count("articles")} />
          {renderNames(articles.list, css.articlesNames)}
        </Block>
      </section>

      <Showcase project={shown} labels={labels} direction={direction} />

      {sheetKey && (
        <ProjectSheet
          projects={projects}
          projectKey={sheetKey}
          labels={labels}
          onChange={setSheetKey}
          onClose={() => setSheetKey(undefined)}
        />
      )}
    </main>
  )
}

interface IBlockProps {
  /** Place in the entrance animation on mobile. */
  index: number
  className?: string
  children: ReactNode
}

const Block = ({ index, className, children }: IBlockProps) => (
  <div
    className={cN(css.block, className)}
    style={{ "--i": index } as CSSProperties}
  >
    {children}
  </div>
)

const Heading = ({ title, count }: { title: string; count: number }) => (
  <h2 className={css.heading}>
    {title} <b>{count}</b>
  </h2>
)
