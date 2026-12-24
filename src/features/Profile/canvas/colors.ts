export const INK = "#292524"
export const PAPER = "#fafaf9"
export const CORAL = "#e9594f"
export const INDIGO = "#312e81"
/** Colour of the page before the visitor changes it. */
export const SHEET = "#fdba74"

/** The dots of the toolbar. Their names are in content/pages/profile.yml, in the same order. */
export const COLORS = [
  INK,
  PAPER,
  CORAL,
  INDIGO,
  "#17506b",
  "#f6c453",
  "#f9a8b4",
]

const DARK = [INK, INDIGO, "#17506b"]
export const isDark = (color: string) => DARK.includes(color)

/** Colour of a text written on `color`. Coral needs a darker ink to reach 4.5. */
export const ink = (color: string) =>
  color === CORAL ? "#1c1917" : isDark(color) ? PAPER : INK

function luminance(color: string) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(color.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG contrast, from 1 to 21. */
export function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}
