import { type FC } from "react"

import { type DeviceKey } from "../devices"
import Discord from "./Discord"
import Minitel from "./Minitel"
import Pigeon from "./Pigeon"
import Sms from "./Sms"
import Telegram from "./Telegram"
import Typewriter from "./Typewriter"

const DRAWINGS: Record<DeviceKey, FC> = {
  typewriter: Typewriter,
  pigeon: Pigeon,
  telegram: Telegram,
  sms: Sms,
  discord: Discord,
  minitel: Minitel,
}

export default DRAWINGS
