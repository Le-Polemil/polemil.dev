import { usePathname } from "next/navigation"

import useNavigation from "./useNavigation"

const useTabs = () => {
  const currentRoute = usePathname()
  const tabs = useNavigation()

  const currentTabIndex = tabs.findIndex((tab) => tab.url === currentRoute)
  const previousTab =
    currentTabIndex - 1 >= 0
      ? tabs[currentTabIndex - 1]
      : tabs[tabs.length - 1]
  const nextTab =
    currentTabIndex + 1 < tabs.length ? tabs[currentTabIndex + 1] : tabs[0]

  return {
    tabs,
    previousTab,
    nextTab,
    currentTabIndex,
    currentTab: currentTabIndex >= 0 ? tabs[currentTabIndex] : null,
  }
}

export default useTabs
