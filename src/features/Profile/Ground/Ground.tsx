import { useEffect, useRef } from "react"

import { cN } from "@/lib"
import { type WithClassNameProps } from "@/types"
import { pluckable } from "./pluckable"

/** The line everything stands on. It is also a string: cross it to pluck it. */
export default function Ground({ className }: WithClassNameProps) {
  const ref = useRef<SVGSVGElement>(null)

  useEffect(() => (ref.current ? pluckable(ref.current) : undefined), [])

  return (
    <svg ref={ref} className={cN("ground", className)} aria-hidden>
      <path />
    </svg>
  )
}
