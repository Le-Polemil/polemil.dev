import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"

import { getSection } from "./useNavigation"

/** The section the visitor comes from. Empty until the visitor has gone from one page to another. */
function usePreviousRoute(): string {
  const pathname = usePathname()

  const ref = useRef<string | null>(null)

  useEffect(() => {
    ref.current = getSection(pathname)
  }, [pathname])

  return ref.current ?? ""
}

export default usePreviousRoute
