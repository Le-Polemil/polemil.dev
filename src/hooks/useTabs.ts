import { usePathname } from "next/navigation"

import useNavigation, { getSection } from "./useNavigation"

const useTabs = () => {
  const currentRoute = getSection(usePathname())
  const tabs = useNavigation().filter((item) => item.inTabs !== false)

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
  }
}

export default useTabs
