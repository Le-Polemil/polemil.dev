import { useMediaQuery } from "usehooks-ts"

import {
  appearFromBottom,
  appearFromLeft,
  appearFromRight,
  appearFromTop,
} from "@/animations/pageContainer"
import { usePathname } from "next/navigation"

import useNavigation from "./useNavigation"

const useAnimatePageProps = (previousRoute: string) => {
  const isNotMobile = useMediaQuery("(min-width: 768px)")
  const tabs = useNavigation()
  const currentRoute = usePathname()

  const currentTabIndex = tabs.findIndex((tab) => tab.url === currentRoute)
  const previousTabIndex = tabs.findIndex((tab) => tab.url === previousRoute)

  if (currentTabIndex === -1) return appearFromBottom
  if (previousTabIndex === -1) return appearFromTop

  if (isNotMobile) {
    return currentTabIndex > previousTabIndex ? appearFromRight : appearFromLeft
  }
  return currentTabIndex > previousTabIndex ? appearFromBottom : appearFromTop
}

export default useAnimatePageProps
