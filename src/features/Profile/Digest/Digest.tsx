import { motion as m } from "framer-motion"

import { fadeInItem } from "@/animations/pageContainer"
import { type Pages } from "@/content/types"
import Feat from "@/features/Profile"
import { AUTHOR, cN } from "@/lib"
import { type WithClassNameProps } from "@/types"

/**
 * @design https://claude.ai/artifact/4nNrae4B8PibTDkFpiUBQ1#Digest.dc.html
 */
export default function Digest({
  className,
  digest,
  links,
}: WithClassNameProps & Pick<Pages["profile"], "digest" | "links">) {
  return (
    <section
      className={cN(
        className,
        "self-center sm:justify-center gap-2",
        "font-rubikReg font-semibold text-base sm:text-xl md:text-2xl lg:text-3xl text-left mb-auto lg:mb-0"
      )}
    >
      <m.h2
        variants={fadeInItem}
        className="hidden lg:block text-6xl lg:text-7xl mb-1"
      >
        {AUTHOR.firstname}{" "}
        <span className="text-stone-50">{AUTHOR.lastname}</span>
      </m.h2>

      <div className="flex flex-col gap-2 group">
        <m.div
          variants={fadeInItem}
          className="order-3 group-hover:push-forward"
        >
          {digest.job}
          <span className="hidden sm:inline"> {digest.seniority}</span>,{" "}
          {digest.specialised}{" "}
          <span className="text-blue-500">{digest.specialty}</span>
        </m.div>
        <m.div
          variants={fadeInItem}
          className="order-4 group-hover:push-forward"
        >
          <span className="">{digest.expert}</span>{" "}
          <span className="text-blue-500 anchor cursor-help">
            {digest.technos[0]}
          </span>{" "}
          {digest.and}{" "}
          <span className="text-blue-500 anchor-2 cursor-help">
            {digest.technos[1]}
          </span>
        </m.div>
        <m.div
          variants={fadeInItem}
          className="order-5 group-hover:push-forward"
        >
          {digest.degree.before}{" "}
          <span className="text-blue-500">{digest.degree.name}</span>{" "}
          {digest.degree.after}
        </m.div>
      </div>
      <Feat.Links
        className="order-6 mt-4 sm:mt-8 mb-4 sm:mb-0 lg:mt-4"
        links={links}
      />
    </section>
  )
}
