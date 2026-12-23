import { useMediaQuery } from "usehooks-ts"

import {
  appearFromBottom,
  appearFromLeft,
  appearFromRight,
  appearFromTop,
} from "@/animations/pageContainer"

import useTabs from "./useTabs"

const useAnimatePageProps = (previousRoute: string) => {
  const isNotMobile = useMediaQuery("(min-width: 768px)")
  const { tabs, currentTabIndex } = useTabs()
  const previousTabIndex = tabs.findIndex((tab) => tab.url === previousRoute)

  if (currentTabIndex === -1) return appearFromBottom
  if (previousTabIndex === -1) return appearFromTop

  if (isNotMobile) {
    return currentTabIndex > previousTabIndex ? appearFromRight : appearFromLeft
  }
  return currentTabIndex > previousTabIndex ? appearFromBottom : appearFromTop
}

export default useAnimatePageProps
