import type { NextApiRequest, NextApiResponse } from "next"
import { randomInt } from "crypto"

const MAX_LENGTHS = {
  firstname: 100,
  lastname: 100,
  email: 200,
  phone: 30,
  message: 4000, // a Discord embed description holds 4096 characters
}
type Field = keyof typeof MAX_LENGTHS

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
  for (const field of Object.keys(MAX_LENGTHS) as Field[]) {
    const value = req.body?.[field] ?? ""
    if (typeof value !== "string" || value.length > MAX_LENGTHS[field]) {
      return res.status(400).json({ error: field })
    }
    contact[field] = value.trim()
  }
  const { firstname, lastname, email, phone, message } = contact
  if (!firstname || !lastname || !/^\S+@\S+$/.test(email)) {
    return res.status(400).json({ error: "required" })
  }

  const webhookUrl = process.env.CONTACT_WEBHOOK_URL
  if (!webhookUrl) {
    console.error("CONTACT_WEBHOOK_URL is not set: contact form disabled")
    return res.status(503).json({ error: "unavailable" })
  }

  const id = String(randomInt(1000, 10000))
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
            description: message,
            fields: [
              { name: "E-mail", value: email },
              ...(phone ? [{ name: "Téléphone", value: phone }] : []),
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
