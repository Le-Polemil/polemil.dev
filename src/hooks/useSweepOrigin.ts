import { usePathname } from "next/navigation"
import { useState } from "react"

import useNavigation, { getSection } from "./useNavigation"

/**
 * The side a block page's background comes from: the right when moving forward
 * in the menu, the left when moving back, the top without a previous page.
 */
export default function useSweepOrigin(previousRoute: string) {
  const items = useNavigation()
  const pathname = usePathname()

  // Kept as it was on arrival: a later change would play the animation again.
  const [origin] = useState(() => {
    const previous = items.findIndex((item) => item.url === previousRoute)
    const current = items.findIndex((item) => item.url === getSection(pathname))
    if (previous === -1 || current === -1) return "top"
    return current > previous ? "right" : "left"
  })

  return origin
}
