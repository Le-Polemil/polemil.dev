import { type Pages } from "@/content/types"

export type ItemKey = keyof Pages["profile"]["items"]
/** Widths of page: computer, tablet, phone. */
export type Mode = "wide" | "mid" | "tall"
/** x, y and font size. The size of a block follows its font size. */
export type Place = [x: number, y: number, size: number]

/** Size of the page each layout is drawn for. */
export const BASE: Record<Mode, [width: number, height: number]> = {
  wide: [1200, 640],
  mid: [700, 620],
  tall: [360, 600],
}

/**
 * The layouts Polémil goes through, one block at a time. Blocks must not
 * overlap, in any language.
 */
export const LAYOUTS: Record<Mode, Array<Record<ItemKey, Place>>> = {
  wide: [
    {
      name: [70, 60, 84],
      photo: [850, 80, 18.5],
      job: [74, 262, 32],
      stack: [74, 380, 21],
      career: [336, 380, 21],
      method: [560, 236, 21],
      contact: [841, 480, 34],
    },
    {
      name: [420, 40, 92],
      photo: [56, 116, 20.5],
      job: [424, 246, 34],
      career: [424, 350, 20],
      stack: [768, 350, 20],
      method: [975, 196, 21],
      contact: [768, 500, 34],
    },
    {
      name: [60, 404, 98],
      photo: [846, 60, 19.5],
      job: [64, 56, 40],
      stack: [64, 200, 23],
      career: [348, 188, 23],
      method: [560, 56, 20],
      contact: [786, 490, 40],
    },
    {
      name: [560, 60, 88],
      photo: [330, 60, 12],
      job: [564, 264, 30],
      stack: [60, 60, 22],
      career: [60, 330, 28],
      method: [860, 280, 24],
      contact: [564, 466, 44],
    },
  ],
  mid: [
    {
      name: [40, 40, 66],
      photo: [470, 40, 11.8],
      job: [42, 196, 27],
      career: [40, 306, 20],
      stack: [384, 306, 18.5],
      method: [384, 426, 19],
      contact: [40, 502, 34],
    },
    {
      name: [290, 44, 63],
      photo: [40, 44, 14],
      job: [294, 190, 27],
      contact: [294, 270, 29],
      career: [40, 354, 20],
      stack: [384, 354, 19],
      method: [384, 480, 19],
    },
  ],
  tall: [
    {
      name: [18, 22, 40],
      job: [20, 116, 21],
      contact: [18, 182, 34],
      career: [18, 282, 14.5],
      stack: [18, 416, 14.5],
      method: [18, 511, 12.4],
      photo: [200, 416, 8.4],
    },
    {
      name: [16, 24, 31],
      photo: [212, 18, 8.1],
      job: [18, 104, 19],
      career: [18, 204, 14.5],
      stack: [18, 342, 14.5],
      method: [190, 342, 13.2],
      contact: [18, 450, 34],
    },
    {
      name: [16, 508, 38],
      photo: [18, 228, 9],
      job: [18, 20, 24],
      career: [18, 94, 14.5],
      stack: [180, 228, 14.5],
      method: [180, 326, 13.2],
      contact: [18, 422, 32],
    },
  ],
}
