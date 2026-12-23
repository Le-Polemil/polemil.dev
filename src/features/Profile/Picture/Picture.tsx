import { motion as m } from "framer-motion"
import Image from "next/image"
import { useState } from "react"

import pictureOfMe from "@/../public/picture.jpg"
import pictureWithoutBg from "@/../public/pictureWithoutBg.png"
import { fadeInItem } from "@/animations/pageContainer"
import SVG from "@/components/svg"
import { type Pages } from "@/content/types"
import { cN } from "@/lib"
import { WithClassNameProps } from "@/types"

const PAWS = 14

/**
 * The photo stands on the ground line, in an arch whose straight sides hide the
 * edges of the picture. Click it: Flóki goes for a walk along the line.
 *
 * @design https://claude.ai/artifact/4nNrae4B8PibTDkFpiUBQ1#Picture.dc.html
 */
export default function Picture({
  className,
  photo,
}: WithClassNameProps & { photo: Pages["profile"]["photo"] }) {
  // Number of the current walk, 0 before the first one.
  const [walk, setWalk] = useState(0)

  return (
    <m.div
      variants={fadeInItem}
      className={cN("relative self-end font-rubikBold", className)}
    >
      <button
        type="button"
        aria-label={photo.call}
        className="arch group"
        onClick={() => setWalk(walk + 1)}
      >
        <span className="arch-window">
          <Image
            className="group-hover:blur-sm transition-all duration-300"
            src={pictureOfMe}
            alt=""
          />
        </span>

        <svg className="arch-ring" viewBox="0 0 200 250" aria-hidden>
          <path d="M3 250V100a97 97 0 0 1 194 0V250" />
        </svg>

        <span className="arch-pop">
          <Image src={pictureWithoutBg} alt={`${photo.me} ${photo.dog}`} />
        </span>

        <span className="arch-label arch-label-me" aria-hidden>
          <span>{photo.me}</span>
          <SVG.ZigZagArrow className="rotate-[45deg]" size={30} />
        </span>
        <span className="arch-label arch-label-dog" aria-hidden>
          <span>{photo.dog}</span>
          <SVG.ZigZagArrow className="ml-auto rotate-[45deg]" size={30} />
        </span>
      </button>

      {walk > 0 && (
        <span key={walk} className="walk" aria-hidden>
          {Array.from({ length: PAWS }, (_, i) => (
            <span
              key={i}
              className="material-icons"
              style={{ "--i": i } as React.CSSProperties}
            >
              pets
            </span>
          ))}
        </span>
      )}
    </m.div>
  )
}
