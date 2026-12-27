import css from "./lostAndFound.module.scss"

/** A paper label, as long as its text. The styles hang it to its object. */
export default function Label({ children }: { children: string }) {
  return (
    <span className={css.tag}>
      <b className={css.label}>
        {/* The two ends of the paper, which must not be stretched. */}
        <i aria-hidden />
        <i aria-hidden />
        {children}
      </b>
    </span>
  )
}
