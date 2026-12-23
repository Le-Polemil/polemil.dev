import { cN } from "@/lib"
import { type WithClassNameProps } from "@/types"
import { useEasterEggs } from "./EasterEggs"
import css from "./easterEggs.module.scss"
import { EGGS, getPicture } from "./eggs"

/** How many dogs are caught. Shown from the first one, not to spoil the hunt. */
export default function Counter({ className }: WithClassNameProps) {
  const { found, texts, openCollection } = useEasterEggs()
  if (!found.length || !texts) return null

  const [first] = EGGS.filter(({ key }) => key === found[0])

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={texts.counter
        .replace("{found}", `${found.length}`)
        .replace("{total}", `${EGGS.length}`)}
      className={cN(css.counter, className)}
      onClick={openCollection}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={getPicture({ ...first, pose: "head" })} alt="" />
      {/* The key replays the animation each time a dog is caught. */}
      <span key={found.length}>
        {found.length}/{EGGS.length}
      </span>
    </button>
  )
}
