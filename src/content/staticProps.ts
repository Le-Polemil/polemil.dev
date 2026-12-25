import { type GetStaticPropsContext } from "next"

import { getEasterEggs, getNavigation, getPage, getSite } from "."
import { DEFAULT_LOCALE, LOCALES } from "./locales"
import { type Locale, type Pages } from "./types"

const isLocale = (locale?: string): locale is Locale =>
  LOCALES.includes(locale as Locale)

/**
 * Builds the getStaticProps of a page: its texts, plus what _app.tsx needs, in
 * the language of the URL. `getData` adds the content specific to the page.
 */
export function staticProps<Name extends keyof Pages, PageData = {}>(
  name: Name,
  getData?: (locale: Locale) => PageData
) {
  return ({ locale = DEFAULT_LOCALE }: GetStaticPropsContext) => {
    if (!isLocale(locale)) throw new Error(`Unknown language: ${locale}`)

    return {
      props: {
        site: getSite(locale),
        navigation: getNavigation(locale),
        easterEggs: getEasterEggs(locale),
        page: getPage(name, locale),
        ...(getData?.(locale) as PageData),
      },
    }
  }
}
