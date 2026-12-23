import Image from "next/image"

import { type Pages, type Project } from "@/content/types"
import { cN } from "@/lib"

import SVG from "@/components/svg"
import css from "./projects.module.scss"

export type Labels = Pages["projects"]["labels"]

interface IProjectProps {
  project: Project
}

interface ILabelledProps extends IProjectProps {
  labels: Labels
}

interface IPictureProps extends IProjectProps {
  className?: string
  /** Width on screen, for the browser to pick the right file. */
  sizes: string
  isEager?: boolean
}

export const Picture = ({
  project: { image, name },
  className,
  sizes,
  isEager,
}: IPictureProps) =>
  image ? (
    <Image
      src={image.src}
      alt={image.alt ?? name}
      width={image.width}
      height={image.height}
      sizes={sizes}
      className={className}
      loading={isEager ? "eager" : "lazy"}
    />
  ) : null

type Fact = "company" | "role" | "status" | "dates" | "skills"

export function Facts({
  project,
  labels,
  only,
}: ILabelledProps & { only: Fact[] }) {
  const values: Record<Fact, string | undefined> = {
    company: project.company,
    role: project.role,
    status: project.status,
    dates: project.dateInfos,
    skills: project.skills.map((skill) => skill.name).join(", "),
  }
  const facts = only.filter((fact) => values[fact])
  if (!facts.length) return null

  return (
    <dl className={css.facts}>
      {facts.map((fact) => (
        <div key={fact} data-fact={fact}>
          <dt>{labels[fact]}</dt>
          <dd>{values[fact]}</dd>
        </div>
      ))}
    </dl>
  )
}

export const Articles = ({ project: { articles } }: IProjectProps) =>
  articles ? (
    <ul className={css.articlesList}>
      {articles.map(({ title, date, link }) => (
        <li key={link}>
          <a href={link} target="_blank" rel="noopener">
            {title}
          </a>
          <small>{date}</small>
        </li>
      ))}
    </ul>
  ) : null

export function ExternalLinks({ project, labels }: ILabelledProps) {
  const { name, link, linkLabel, githubLink } = project
  const codeLabel = labels.code.replace("{name}", name)

  return (
    <>
      {link && (
        <a className={css.button} href={link} target="_blank" rel="noopener">
          {linkLabel ?? labels.visit}
          <span className={cN("material-icons", css.external)} aria-hidden>
            north_east
          </span>
        </a>
      )}
      {githubLink && (
        <a
          className={css.github}
          href={githubLink}
          target="_blank"
          rel="noopener"
          aria-label={codeLabel}
          title={codeLabel}
        >
          <SVG.Github />
        </a>
      )}
    </>
  )
}
