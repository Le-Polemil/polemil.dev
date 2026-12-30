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
  tall: [360, 820],
}

/** Height of the page for a width. A phone scrolls, so its page is longer. */
export const getHeight = (width: number) =>
  600 +
  (40 * (width - 360)) / 840 +
  (220 * Math.max(0, 520 - width)) / (520 - 360)

/**
 * The layouts Polémil goes through, one block at a time. Blocks must not
 * overlap, in any language.
 */
export const LAYOUTS: Record<Mode, Array<Record<ItemKey, Place>>> = {
  wide: [
    {
      name: [70, 50, 84],
      photo: [850, 70, 18.5],
      job: [74, 264, 32],
      situation: [336, 239, 16.9],
      stack: [74, 428, 21],
      career: [336, 428, 21],
      cv: [694, 430, 22.5],
      method: [617, 70, 21],
      contact: [841, 528, 34],
    },
    {
      name: [400, 36, 92],
      photo: [56, 40, 17],
      job: [404, 240, 32],
      situation: [400, 338, 17],
      cv: [985, 44, 22],
      method: [940, 256, 20],
      stack: [930, 420, 18.5],
      career: [56, 420, 19],
      contact: [400, 532, 32],
    },
    {
      name: [60, 400, 92],
      photo: [860, 50, 18],
      job: [64, 50, 38],
      method: [400, 44, 19],
      cv: [660, 44, 20],
      situation: [64, 180, 17.5],
      stack: [604, 232, 19.5],
      career: [610, 392, 14.8],
      contact: [790, 532, 38],
    },
    {
      name: [700, 44, 80],
      photo: [500, 44, 11],
      job: [704, 226, 30],
      career: [60, 44, 25],
      situation: [60, 290, 18.5],
      stack: [60, 502, 19],
      cv: [990, 238, 22],
      method: [690, 330, 22],
      contact: [640, 500, 46],
    },
  ],
  mid: [
    {
      name: [36, 32, 60],
      photo: [500, 30, 10.5],
      job: [38, 170, 25],
      cv: [396, 50, 15.5],
      situation: [36, 262, 15.5],
      method: [510, 268, 17],
      career: [36, 436, 17],
      stack: [510, 396, 14.3],
      contact: [330, 506, 33],
    },
    {
      name: [220, 32, 64],
      photo: [36, 32, 10],
      job: [224, 176, 26],
      cv: [608, 40, 12],
      contact: [440, 176, 24],
      situation: [36, 254, 16],
      method: [526, 262, 16.5],
      career: [36, 434, 18],
      stack: [344, 434, 20],
    },
  ],
  tall: [
    {
      name: [18, 22, 40],
      job: [20, 116, 21],
      cv: [258, 62, 13.5],
      situation: [18, 190, 16.2],
      contact: [18, 397, 34],
      career: [18, 495, 14.5],
      stack: [18, 630, 14.5],
      method: [18, 728, 12.4],
      photo: [200, 630, 8.4],
    },
    {
      name: [16, 24, 33],
      photo: [214, 20, 8],
      job: [18, 110, 21],
      career: [18, 198, 14.5],
      situation: [18, 336, 16.2],
      stack: [18, 548, 15.5],
      method: [192, 548, 15.5],
      contact: [18, 690, 23.5],
      cv: [258, 664, 14.5],
    },
    {
      job: [18, 20, 26],
      cv: [258, 18, 14],
      contact: [18, 100, 23.5],
      situation: [18, 176, 16.2],
      photo: [18, 388, 10],
      stack: [192, 388, 14.5],
      method: [192, 488, 14.5],
      career: [18, 606, 14.5],
      name: [16, 736, 34],
    },
  ],
}
