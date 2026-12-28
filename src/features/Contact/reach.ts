/** The visitor leaves either an e-mail or a phone number, in one field. */

const EMAIL = /^[^\s@<>()[\]]+@[^\s@<>()[\]]+\.[^\s@<>()[\]]+$/
const PHONE = /^\+?[0-9 ().-]{6,30}$/

const MAIL_DOMAINS =
  "gmail.com hotmail.com hotmail.fr outlook.com outlook.fr yahoo.com yahoo.fr icloud.com orange.fr free.fr laposte.net wanadoo.fr proton.me yandex.ru mail.ru mail.com ymail.com".split(
    " "
  )

/** The same rules as in the API. */
export function getReachKind(reach: string): "email" | "phone" | undefined {
  const text = reach.trim()
  if (EMAIL.test(text)) return "email"
  if (PHONE.test(text)) return "phone"
}

/** One letter added, missing, wrong, or swapped with the next one. */
function isOneSlipAway(a: string, b: string) {
  if (a === b || Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (a[i] === b[i] && i < a.length) i++
  const rest = (text: string, from: number) => text.slice(from)
  return (
    rest(a, i + 1) === rest(b, i + 1) ||
    rest(a, i + 1) === rest(b, i) ||
    rest(a, i) === rest(b, i + 1) ||
    (a[i] === b[i + 1] &&
      a[i + 1] === b[i] &&
      rest(a, i + 2) === rest(b, i + 2))
  )
}

/** The address the visitor probably meant. */
export function getMeantEmail(email: string) {
  const [name, domain = ""] = email.trim().toLowerCase().split("@")
  if (!name || MAIL_DOMAINS.includes(domain)) return undefined
  const meant = MAIL_DOMAINS.find((known) => isOneSlipAway(domain, known))
  return meant && `${name}@${meant}`
}
