import { fadeInItem } from "@/animations/pageContainer"
import { type Pages } from "@/content/types"
import { cN } from "@/lib"
import { WithClassNameProps } from "@/types"
import { motion as m } from "framer-motion"
import { Stat } from "./Stat"

type Stats = Pages["profile"]["stats"]

const STYLES: Record<
  keyof Stats,
  { className: string; countClassName?: string }
> = {
  experience: {
    className: "area-[s1]",
    countClassName: "after:!text-indigo-400",
  },
  projects: {
    className: "area-[s2]",
    countClassName: "after:!text-purplish-600",
  },
  technos: { className: "area-[s3]", countClassName: "after:!text-blue-500" },
  words: { className: "area-[s4]" },
}

/**
 * @design https://claude.ai/artifact/4nNrae4B8PibTDkFpiUBQ1#Stats.dc.html
 */
export default function Stats({
  className,
  stats,
}: WithClassNameProps & { stats: Stats }) {
  return (
    <m.div
      variants={fadeInItem}
      className={cN(
        "stats grid template-[stats] lg:template-[stats-lg] w-full max-h-full lg:gap-x-12",
        "pl-6 sm:px-[clamp(0rem,10vw,5rem)] lg:px-0 gap-y-3 sm:gap-y-6",
        className
      )}
    >
      {(Object.keys(STYLES) as Array<keyof Stats>).map((key) => (
        <Stat
          key={key}
          {...stats[key]}
          {...STYLES[key]}
          target={stats[key].href.startsWith("http") ? "_blank" : undefined}
        />
      ))}
    </m.div>
  )
}
