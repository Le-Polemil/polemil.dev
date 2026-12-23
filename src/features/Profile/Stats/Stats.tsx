import { fadeInItem } from "@/animations/pageContainer"
import { type Pages } from "@/content/types"
import { cN } from "@/lib"
import { WithClassNameProps } from "@/types"
import { motion as m } from "framer-motion"
import { Stat } from "./Stat"

const AREAS = ["area-[s1]", "area-[s2]", "area-[s3]", "area-[s4]"]

const COUNT_COLORS: Record<string, string> = {
  "/timeline": "after:!text-indigo-400",
  "/projects": "after:!text-purplish-600",
  "/stack": "after:!text-blue-500",
}

/**
 * @design https://claude.ai/artifact/4nNrae4B8PibTDkFpiUBQ1#Stats.dc.html
 */
export default function Stats({
  className,
  stats,
}: WithClassNameProps & { stats: Pages["profile"]["stats"] }) {
  return (
    <m.div
      variants={fadeInItem}
      className={cN(
        "stats grid template-[stats] lg:template-[stats-lg] w-full max-h-full lg:gap-x-12",
        "pl-6 sm:px-[clamp(0rem,10vw,5rem)] lg:px-0 gap-y-3 sm:gap-y-6",
        className
      )}
    >
      {stats.map((stat, index) => (
        <Stat
          key={stat.text}
          {...stat}
          target={stat.href.startsWith("http") ? "_blank" : undefined}
          countClassName={COUNT_COLORS[stat.href]}
          className={AREAS[index]}
        />
      ))}
    </m.div>
  )
}
