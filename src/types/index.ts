import { CSSProperties } from "react"

import { type ContentImage } from "@/content/types"

export interface IPageProps {
  previousRoute: string
  pathname: string
}

export interface IIcon {
  size?: string | number
  width?: string | number
  height?: string | number
  color?: string
  textColor?: string
  className?: string
  style?: CSSProperties
  shouldntPreserveRatio?: boolean
}

export interface WithClassNameProps {
  className?: string
}

export interface ICard {
  image?: ContentImage
  title: string
  description: string
}
