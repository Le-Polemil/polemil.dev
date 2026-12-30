/** What Polémil does while the visitor writes nothing. */
export type Chore =
  | "type"
  | "roll"
  | "cap"
  | "wire"
  | "tap"
  | "price"
  | "feed"
  | "network"
  | "wave"
  | "mute"
  | "coffee"
  | "spin"
  | "ghost"
  | "meter"

interface IDevice {
  /** Colours of the page and of the menu. */
  background: string
  color: string
  /** Colour of the dot of the logo, when white does not show. */
  dot?: string
  /** As a server of Discord, when the colours of the page do not do. */
  server?: { background: string; color: string }
  /** Drawn in a box of 24 x 24. */
  icon: string
  /**
   * Where Polémil stands on the 1440 x 780 mockup, and how far up and down he
   * follows the fields. Without it, he is part of the drawing.
   */
  cursor?: { x: number; y: number; from: number; to: number }
  /** With the place he goes to, on the mockup. */
  chores: Array<[chore: Chore, x?: number, y?: number]>
}

export type DeviceKey =
  | "typewriter"
  | "pigeon"
  | "telegram"
  | "sms"
  | "discord"
  | "minitel"

/** In the order of the buttons. */
export const DEVICES: Record<DeviceKey, IDevice> = {
  typewriter: {
    background: "#c9b6ee",
    color: "#241a35",
    icon: "M7 9V3h10v6M4 9h16l1 11H3zM7 13h.01M11 13h.01M15 13h.01M8 17h8",
    cursor: { x: 1086, y: 76, from: 76, to: 76 },
    chores: [
      ["type", 640, 640],
      ["roll", 170, 392],
    ],
  },
  pigeon: {
    background: "#ffb9a3",
    color: "#23284d",
    icon: "M20 7h-2a3 3 0 0 0-6 0c0 4-4 5-9 10 5 3 14 2 15-6V9zM10 19v3M14 18v3",
    cursor: { x: 1050, y: 520, from: 480, to: 520 },
    chores: [
      ["cap", 1130, 96],
      ["wire", 80, 206],
    ],
  },
  telegram: {
    background: "#c3d9e3",
    color: "#1f2a2e",
    server: { background: "#dbeaf0", color: "#1e4b61" },
    icon: "M3 5h2M9 5h6M19 5h2M3 12h6M13 12h2M19 12h2M3 19h2M9 19h2M15 19h6",
    cursor: { x: 104, y: 684, from: 684, to: 684 },
    chores: [
      ["tap", 925, 622],
      ["price", 1300, 212],
    ],
  },
  sms: {
    background: "#a9c96b",
    color: "#1f3312",
    icon: "M7 2h10v20H7zM9.5 5h5v5h-5zM10 14h.01M14 14h.01M10 18h.01M14 18h.01",
    cursor: { x: 1056, y: 98, from: 98, to: 98 },
    chores: [
      ["feed", 1150, 96],
      ["network", 1250, 560],
    ],
  },
  discord: {
    background: "#313338",
    color: "#f2f3f5",
    server: { background: "#5865f2", color: "#fff" },
    icon: "M3 4h18v13H11l-5 4v-4H3zM8 10.5h.01M12 10.5h.01M16 10.5h.01",
    chores: [["wave"], ["mute"]],
  },
  minitel: {
    background: "#0b0b18",
    color: "#fff",
    server: { background: "#2b35ff", color: "#ffe94a" },
    icon: "M4 3h16v12H4zM7 6h10v6H7zM3 21l2-6h14l2 6z",
    chores: [["coffee"], ["spin"], ["ghost"], ["meter"]],
  },
}

export const DEVICE_KEYS = Object.keys(DEVICES) as DeviceKey[]

export const isDeviceKey = (key: string): key is DeviceKey => key in DEVICES
