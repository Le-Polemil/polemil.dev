import { motion as m } from "framer-motion"

import { fadeInItem } from "@/animations/pageContainer"
import SVG from "@/components/svg"
import { type Pages } from "@/content/types"
import { cN } from "@/lib"
import { WithClassNameProps } from "@/types"

const LANGUAGES = {
  fr: { name: "Français", Flag: SVG.flags.France },
  en: { name: "English", Flag: SVG.flags.GreatBritain },
  ru: { name: "Русский", Flag: SVG.flags.Russia },
}

/**
 * One flag per language, named in that language, planted in the ground line.
 *
 * @design https://claude.ai/artifact/4nNrae4B8PibTDkFpiUBQ1#Languages.dc.html
 */
export default function Languages({
  className,
  langs,
}: WithClassNameProps & { langs: Pages["profile"]["langs"] }) {
  return (
    <m.ul variants={fadeInItem} className={cN("flags", className)}>
      {(Object.keys(LANGUAGES) as Array<keyof typeof LANGUAGES>).map((lang) => {
        const { name, Flag } = LANGUAGES[lang]

        return (
          <li key={lang}>
            <span className="font-rubikBold" lang={lang}>
              {name}
            </span>
            <span>{langs[lang]}</span>
            <span className="flag" aria-hidden>
              <Flag shouldntPreserveRatio />
            </span>
          </li>
        )
      })}
    </m.ul>
  )
}
