const LATIN =
  "A.- B-... C-.-. D-.. E. F..-. G--. H.... I.. J.--- K-.- L.-.. M-- N-. O--- P.--. Q--.- R.-. S... T- U..- V...- W.-- X-..- Y-.-- Z--.."
const CYRILLIC =
  "А.- Б-... В.-- Г--. Д-.. Е. Ж...- З--.. И.. К-.- Л.-.. М-- Н-. О--- П.--. Р.-. С... Т- У..- Ф..-. Х.... Ц-.-. Ч---. Ш---- Щ--.- Ъ--.-- Ы-.-- Ь-..- Э..-.. Ю..-- Я.-.-"
const DIGITS =
  "0----- 1.---- 2..--- 3...-- 4....- 5..... 6-.... 7--... 8---.. 9----."

const CODES = new Map(
  `${LATIN} ${CYRILLIC} ${DIGITS}`
    .split(" ")
    .map((entry) => [entry[0], entry.slice(1)])
)

const NOT_WRITTEN = new RegExp("[^\\p{L}\\p{N} ]", "gu")

/** The end of a text in Morse, one entry per letter. A space is empty. */
export function getMorse(text: string, length: number) {
  const letters = Array.from(
    text
      .normalize("NFD")
      .toUpperCase()
      .replace(NOT_WRITTEN, "")
      .replace(/ +/g, " ")
      .trim()
  )
  return letters.slice(-length).map((letter) => CODES.get(letter) ?? "")
}
