import { AnimatePresence, motion as m } from "framer-motion"
import { AppProps } from "next/app"
import Head from "next/head"
import Link from "next/link"

import { DEFAULT_LOCALE, LOCALES } from "@/content/locales"
import { type Locale, type NavigationItem, type Site } from "@/content/types"
import { NavigationContext } from "@/hooks/useNavigation"
import usePreviousRoute from "@/hooks/usePreviousRoute"
import { AUTHOR, cN, SITE_URL, THUMBNAIL_URL } from "@/lib"
import { IPageProps } from "@/types"

import Arrows from "@/components/Arrows"
import LanguageSwitcher from "@/components/LanguageSwitcher"
import Logo from "@/components/Logo"
import Tabs from "@/components/Tabs"

import "@/styles/_globals.scss"
import "@/styles/animations.scss"
import "@/styles/fonts.scss"
import "@/styles/inputs.scss"
import "@/styles/pages.scss"
import "@/styles/transitions.scss"
import "@fontsource/material-icons-rounded"

// Optional: Next.js renders its own error page without them.
type AppPageProps = IPageProps & { navigation?: NavigationItem[]; site?: Site }

const getUrl = (locale: string, pathname: string) =>
  SITE_URL + (locale === DEFAULT_LOCALE ? "" : `/${locale}`) + pathname

function MyApp({ Component, pageProps, router }: AppProps<AppPageProps>) {
  const previousRoute = usePreviousRoute()
  const { site, navigation = [] } = pageProps
  const { pathname, locale = DEFAULT_LOCALE } = router

  return (
    <NavigationContext.Provider value={navigation}>
      <Head>
        <link rel="shortcut icon" href="/icon/favicon.ico" />
        <meta name="description" content={site?.description} />
        {/* Meta keywords (optionnel, moins utilisé de nos jours) */}
        <meta name="keywords" content={site?.keywords} />

        {/* La même page dans les autres langues */}
        {pathname !== "/404" &&
          LOCALES.map((lang: Locale) => (
            <link
              key={lang}
              rel="alternate"
              hrefLang={lang}
              href={getUrl(lang, pathname)}
            />
          ))}

        {/* Auteur */}
        <meta
          name="author"
          content={`${AUTHOR.firstname} ${AUTHOR.lastname}`}
        />

        {/* Open Graph (pour un meilleur partage sur les réseaux sociaux) */}
        <meta property="og:image" content={THUMBNAIL_URL} />
        <meta property="og:title" content={site?.title} />
        <meta property="og:description" content={site?.description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={getUrl(locale, pathname)} />

        {/* Twitter Card (pour un meilleur affichage sur Twitter) */}
        <meta name="twitter:image" content={THUMBNAIL_URL} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={site?.title} />
        <meta name="twitter:description" content={site?.description} />
      </Head>

      <div
        className={cN(
          "relative text-stone-800 font-rubikReg h-screen overflow-hidden",
          "py-6 lg:py-12 px-8 lg:px-[8vw] 2xl:px-[calc(5rem_+_3vw)] 3xl:px-[8vw]"
        )}
      >
        <div className="flex justify-between lg:hidden sticky z-30">
          <Logo />

          <LanguageSwitcher className="ml-auto mr-4" />

          <AnimatePresence initial={false}>
            {router.pathname !== "/contact" && (
              <m.span
                key="email"
                className="group"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.25 } }}
                exit={{
                  opacity: 0,
                  transition: { delay: 0.45, duration: 0.15 },
                }}
              >
                <div className="flex items-center justify-center relative h-full w-full">
                  <Link href="/contact">
                    <span
                      className={cN(
                        "nav-email relative w-10 h-10 text-4xl",
                        "group-hover:rotate-[30deg] group-hover:translate-y-3 transition-all duration-500"
                      )}
                    >
                      <span className="material-icons z-10">mail</span>
                    </span>
                  </Link>
                </div>
              </m.span>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-x-12 lg:w-full absolute left-0 right-0 bottom-0 lg:sticky z-30 mb-4 md:mb-2 lg:mb-0">
          <Logo className="hidden lg:flex" />
          <div className="flex-1">
            <Tabs />
          </div>
          <LanguageSwitcher className="hidden lg:flex text-lg" />
        </div>
        <AnimatePresence initial={false}>
          <Component
            {...pageProps}
            previousRoute={previousRoute}
            key={router.pathname}
          />
        </AnimatePresence>
        <Arrows />
      </div>
    </NavigationContext.Provider>
  )
}

export default MyApp
