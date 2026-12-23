import { motion as m } from "framer-motion"
import Link from "next/link"

import { fadeInItem } from "@/animations/pageContainer"
import { type Pages } from "@/content/types"
import Feat from "@/features/Profile"
import { AUTHOR, cN } from "@/lib"
import { type WithClassNameProps } from "@/types"

const ACCENT = "text-blue-800"

/**
 * @design https://claude.ai/artifact/4nNrae4B8PibTDkFpiUBQ1#Digest.dc.html
 */
export default function Digest({
  className,
  digest,
  links,
}: WithClassNameProps & Pick<Pages["profile"], "digest" | "links">) {
  const { role, company, method, technos, degree } = digest

  return (
    <section
      className={cN(
        className,
        "self-center gap-2 pt-4 lg:py-6",
        "font-rubikReg font-semibold text-lg sm:text-xl md:text-2xl min-[1400px]:text-3xl text-left"
      )}
    >
      <m.h2
        variants={fadeInItem}
        className="hidden lg:block text-6xl min-[1400px]:text-7xl mb-3 whitespace-nowrap"
      >
        {AUTHOR.firstname}{" "}
        <span className="text-stone-50">{AUTHOR.lastname}</span>
      </m.h2>

      {/* The line under the mouse stays sharp, the others blur. */}
      <div className="flex flex-col gap-2 group">
        <m.p variants={fadeInItem} className="group-hover:push-forward">
          {role.before} <span className={ACCENT}>{role.accent}</span>{" "}
          {role.after}{" "}
          <Link href="/timeline" className={cN(ACCENT, "elao")}>
            {company.replace(/_$/, "")}
            <span className="caret">_</span>
          </Link>
        </m.p>
        <m.p variants={fadeInItem} className="typed group-hover:push-forward">
          {method.before}{" "}
          <Link href="/how-i-work" className={ACCENT}>
            {method.accent}
          </Link>{" "}
          <span className="typed-text">{method.after}</span>
        </m.p>
        <m.p variants={fadeInItem} className="group-hover:push-forward">
          {digest.expert}{" "}
          <span className={cN(ACCENT, "bubbles")}>{technos[0]}</span>{" "}
          {digest.and}{" "}
          <span className={cN(ACCENT, "bubbles")}>{technos[1]}</span>
        </m.p>
        <m.p variants={fadeInItem} className="degree group-hover:push-forward">
          {degree.before}{" "}
          <span className={cN(ACCENT, "relative inline-block")}>
            {degree.name}
            <span aria-hidden className="degree-hat material-icons">
              school
            </span>
          </span>{" "}
          {degree.after}
        </m.p>
      </div>
      <Feat.Links className="mt-6 lg:mt-3 min-[1200px]:mt-6 lg:max-w-sm min-[1200px]:max-w-none" links={links} />
    </section>
  )
}
