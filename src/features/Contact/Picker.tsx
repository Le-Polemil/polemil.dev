import { type CSSProperties } from "react"

import { type Pages } from "@/content/types"
import css from "./contact.module.scss"
import { DEVICE_KEYS, type DeviceKey, DEVICES } from "./devices"

interface IPickerProps {
  text: Pages["contact"]
  current: DeviceKey
  onPick: (device: DeviceKey) => void
}

/** The colours are for Discord, where the devices are servers. */
const getLook = (key: DeviceKey) => {
  const { background, color } = DEVICES[key].server ?? DEVICES[key]
  return { "--server": background, "--server-ink": color } as CSSProperties
}

export default function Picker({ text, current, onPick }: IPickerProps) {
  return (
    <div role="group" aria-label={text.change} className={css.picker}>
      {DEVICE_KEYS.map((key) => (
        <button
          key={key}
          type="button"
          aria-label={text[key].name}
          title={text[key].name}
          aria-pressed={key === current}
          onClick={() => onPick(key)}
          style={getLook(key)}
        >
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d={DEVICES[key].icon} />
          </svg>
        </button>
      ))}
    </div>
  )
}
