import type { NextApiRequest, NextApiResponse } from "next"
import { randomInt } from "crypto"

import { CONTACT_MAX_LENGTHS } from "@/constants"

type Field = keyof typeof CONTACT_MAX_LENGTHS

const EMAIL = /^[^\s@<>()[\]]+@[^\s@<>()[\]]+\.[^\s@<>()[\]]+$/
/** Same as the pattern of the form. */
const PHONE = /^\+?[0-9 ().-]{6,30}$/

// For all visitors together, so that a script can't flood the channel. The
// count lives in memory: it restarts with the server.
const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 10
let recentSends: number[] = []

function isRateLimited() {
  const now = Date.now()
  recentSends = recentSends.filter((time) => now - time < WINDOW_MS)
  if (recentSends.length >= MAX_PER_WINDOW) return true
  recentSends.push(now)
  return false
}

/** Breaks `[text](url)`, which Discord would show as a link hiding its target. */
const withoutMaskedLinks = (text: string) => text.replace(/\]\(/g, "]\\(")

/** Forwards the contact form to the Discord webhook set in CONTACT_WEBHOOK_URL. */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST")
    return res.status(405).end()
  }

  const contact = {} as Record<Field, string>
  for (const field of Object.keys(CONTACT_MAX_LENGTHS) as Field[]) {
    const value = req.body?.[field] ?? ""
    if (
      typeof value !== "string" ||
      value.length > CONTACT_MAX_LENGTHS[field]
    ) {
      return res.status(400).json({ error: field })
    }
    contact[field] = value.trim()
  }
  const { firstname, lastname, email, phone, message } = contact
  // An e-mail or a phone number: one of the two is enough to answer.
  if (
    !firstname ||
    !lastname ||
    !(email || phone) ||
    (email && !EMAIL.test(email)) ||
    (phone && !PHONE.test(phone))
  ) {
    return res.status(400).json({ error: "required" })
  }

  const id = String(randomInt(1000, 10000))

  // Hidden field of the form: only a bot fills it. It gets the usual answer.
  if (req.body.website) return res.status(201).json({ id })

  const webhookUrl = process.env.CONTACT_WEBHOOK_URL
  if (!webhookUrl) {
    console.error("CONTACT_WEBHOOK_URL is not set: contact form disabled")
    return res.status(503).json({ error: "unavailable" })
  }

  if (isRateLimited()) return res.status(429).json({ error: "rate" })

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        allowed_mentions: { parse: [] },
        embeds: [
          {
            title: `Contact #${id} : ${firstname} ${lastname}`,
            description: withoutMaskedLinks(message),
            fields: [
              ...(email ? [{ name: "E-mail", value: email }] : []),
              ...(phone
                ? [{ name: "Téléphone", value: withoutMaskedLinks(phone) }]
                : []),
            ],
          },
        ],
      }),
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
  } catch (error) {
    console.error("Contact webhook failed:", (error as Error).message)
    return res.status(502).json({ error: "delivery" })
  }

  return res.status(201).json({ id })
}
