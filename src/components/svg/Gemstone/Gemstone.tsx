import { IIcon } from "../../../types"

/** Icon of the app. `--gem` adapts it to a dark background. */
export default function Gemstone({ className }: IIcon) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 18 18"
      aria-hidden="true"
      className={className}
      color="var(--gem, #8a2f1d)"
    >
      <path
        d="M9 1.5L16.5 9 9 16.5 1.5 9z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M9 5.5L12.5 9 9 12.5 5.5 9z" fill="currentColor" />
    </svg>
  )
}
