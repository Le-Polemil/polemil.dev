import { createContext, useContext } from "react"

import { type NavigationItem } from "@/content/types"

/** Filled by _app.tsx with the `navigation` prop of the current page. */
export const NavigationContext = createContext<NavigationItem[]>([])

/** The url of the menu entry a page belongs to: "/projects/unaya" is in "/projects". */
export const getSection = (pathname: string) => `/${pathname.split("/")[1]}`

const useNavigation = () => useContext(NavigationContext)

export default useNavigation
