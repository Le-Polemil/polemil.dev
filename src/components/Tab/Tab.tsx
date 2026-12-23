import { item } from "@/animations/pageContainer"
import { cN } from "@/lib"
import { motion as m } from "framer-motion"
import Link from "next/link"

export interface TabType {
  id: string
  url: string
  text: string
  icon: string
  index: number
  orderOnMobile?: number
  className?: string
}

/**
 * @design https://claude.ai/artifact/4nNrae4B8PibTDkFpiUBQ1#Tab.dc.html
 */
export default function Tab({
  id,
  url,
  icon,
  text,
  index,
  orderOnMobile,
  className,
}: TabType) {
  return (
    <m.div
      variants={item}
      className={cN(
        orderOnMobile && `order-${orderOnMobile}`,
        `lg:order-${index + 1}`,
        "lg:flex flex-1 w-16 lg:flex-initial lg:w-auto rounded-full lg:rounded-2xl xl:rounded-full",
        "tab group hover:bg-opacity-10 hover:bg-stone-950 cursor-pointer",
        "overflow-hidden lg:overflow-visible text-center",
        className
      )}
    >
      <Link
        href={url}
        className="py-1 lg:py-2 px-4 lg:px-2 2xl:px-4 md:gap-2 flex-1 flex flex-col xl:flex-row items-center justify-center"
        tabIndex={index + 1}
      >
        <span className="material-icons group-hover:tilt-shake text-2xl lg:text-4xl">
          {icon}
        </span>
        <span className="inline-block text-sm leading-tight sm:text-base sm:leading-tight lg:text-sm lg:leading-tight xl:text-base xl:leading-tight 2xl:text-xl 2xl:leading-tight">
          {text}
        </span>
      </Link>
    </m.div>
  )
}
