import { createContext, useContext } from "react"

import { type NavigationItem } from "@/content/types"

/** Filled by _app.tsx with the `navigation` prop of the current page. */
export const NavigationContext = createContext<NavigationItem[]>([])

const useNavigation = () => useContext(NavigationContext)

export default useNavigation
