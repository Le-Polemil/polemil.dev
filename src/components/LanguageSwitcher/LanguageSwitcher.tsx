import Link from "next/link"
import { useRouter } from "next/router"

import { LOCALES } from "@/content/locales"
import { type Locale } from "@/content/types"
import { cN } from "@/lib"
import { type WithClassNameProps } from "@/types"

interface ILanguageSwitcherProps extends WithClassNameProps {
  linkClassName?: string
  currentClassName?: string
}

const NAMES: Record<Locale, string> = {
  fr: "Français",
  en: "English",
  ru: "Русский",
}

/** Next.js reads this cookie before the browser's language on the home page. */
function rememberLocale(locale: Locale) {
  document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=31536000; samesite=lax`
}

export default function LanguageSwitcher({
  className,
  linkClassName = "hover:text-stone-50",
  currentClassName = "text-stone-50",
}: ILanguageSwitcherProps) {
  const { asPath, locale: current } = useRouter()

  return (
    <ul className={cN("flex items-center font-rubikBold", className)}>
      {LOCALES.map((locale) => (
        <li key={locale}>
          <Link
            href={asPath}
            locale={locale}
            replace
            scroll={false}
            hrefLang={locale}
            lang={locale}
            title={NAMES[locale]}
            aria-label={NAMES[locale]}
            aria-current={locale === current ? "true" : undefined}
            onClick={() => rememberLocale(locale)}
            className={cN(
              "block px-1.5 py-2 uppercase transition-colors",
              linkClassName,
              locale === current && currentClassName
            )}
          >
            {locale}
          </Link>
        </li>
      ))}
    </ul>
  )
}
