import { AnimatePresence, motion as m } from "framer-motion"
import { type NextPage } from "next"
import { AppProps } from "next/app"
import Head from "next/head"
import Link from "next/link"

import { stay } from "@/animations/pageContainer"
import { PAGE_ANIM_MS } from "@/constants"
import { DEFAULT_LOCALE, LOCALES } from "@/content/locales"
import {
  type EasterEggsTexts,
  type Locale,
  type NavigationItem,
  type Site,
} from "@/content/types"
import EasterEggs, { Counter } from "@/features/EasterEggs"
import { NavigationContext } from "@/hooks/useNavigation"
import usePreviousRoute from "@/hooks/usePreviousRoute"
import useVisits from "@/hooks/useVisits"
import { AUTHOR, cN, SITE_URL, THUMBNAIL_URL } from "@/lib"
import { IPageProps } from "@/types"

import Arrows from "@/components/Arrows"
import LanguageSwitcher from "@/components/LanguageSwitcher"
import Logo from "@/components/Logo"
import Tabs from "@/components/Tabs"

import "@/styles/_globals.scss"
import "@/styles/animations.scss"
import "@/styles/fonts.scss"
import "@/styles/pages.scss"
import "@/styles/transitions.scss"
import "@fontsource/material-icons-rounded"

// The devices of the Contact page. The last three only bring their Cyrillic
// letters, that the others do not have. Loaded when a text needs them.
import "@fontsource/courier-prime/latin-400.css"
import "@fontsource/courier-prime/latin-700.css"
import "@fontsource/kalam/latin-400.css"
import "@fontsource/kalam/latin-700.css"
import "@fontsource/special-elite/latin-400.css"
import "@fontsource/vt323/latin-400.css"
import "@fontsource/pangolin/cyrillic-400.css"
import "@fontsource/handjet/cyrillic-400.css"
import "@fontsource/pt-mono/cyrillic-400.css"

// Next.js removes the styles of a page as soon as you leave it, while the page
// is still visible under the next one. Loaded here, they stay.
import "@/components/BlocksPage/blocksPage.module.scss"
import "@/components/Header/header.module.scss"
import "@/components/Logo/logo.module.scss"
import "@/features/Contact/contact.module.scss"
import "@/features/Contact/drawings/discord.module.scss"
import "@/features/Contact/drawings/minitel.module.scss"
import "@/features/Contact/drawings/pigeon.module.scss"
import "@/features/Contact/drawings/sms.module.scss"
import "@/features/Contact/drawings/telegram.module.scss"
import "@/features/Contact/drawings/typewriter.module.scss"
import "@/features/EasterEggs/easterEggs.module.scss"
import "@/features/Experience/experience.module.scss"
import "@/features/Legal/legal.module.scss"
import "@/features/LostAndFound/lostAndFound.module.scss"
import "@/features/Profile/profile.module.scss"
import "@/features/Projects/projects.module.scss"
import "@/features/Stack/stack.module.scss"
import "@/features/Workflow/workflow.module.scss"

// Optional: Next.js renders its own error page without them.
type AppPageProps = IPageProps & {
  navigation?: NavigationItem[]
  site?: Site
  easterEggs?: EasterEggsTexts
}

/** These have no address of their own. */
const isErrorPage = (pathname: string) =>
  pathname === "/404" || pathname === "/500"

const getUrl = (locale: string, pathname: string) =>
  SITE_URL + (locale === DEFAULT_LOCALE ? "" : `/${locale}`) + pathname

type AppPropsWithHeader = AppProps<AppPageProps> & {
  /** Set on the pages that draw the menu themselves, with BlocksPage. */
  Component: NextPage<AppPageProps> & { hasOwnHeader?: boolean }
}

function MyApp({ Component, pageProps, router }: AppPropsWithHeader) {
  const previousRoute = usePreviousRoute()
  useVisits(router)
  const { site, navigation = [], easterEggs } = pageProps
  const { pathname, asPath, locale = DEFAULT_LOCALE } = router
  const path = asPath.split(/[?#]/)[0]

  return (
    <NavigationContext.Provider value={navigation}>
      <Head>
        <link rel="shortcut icon" href="/icon/favicon.ico" />
        <meta name="description" content={site?.description} />
        {/* Meta keywords (optionnel, moins utilisé de nos jours) */}
        <meta name="keywords" content={site?.keywords} />

        {/* La même page dans les autres langues */}
        {!isErrorPage(pathname) &&
          LOCALES.map((lang: Locale) => (
            <link
              key={lang}
              rel="alternate"
              hrefLang={lang}
              href={getUrl(lang, path)}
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
        <meta property="og:url" content={getUrl(locale, path)} />

        {/* Twitter Card (pour un meilleur affichage sur Twitter) */}
        <meta name="twitter:image" content={THUMBNAIL_URL} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={site?.title} />
        <meta name="twitter:description" content={site?.description} />
      </Head>

      <EasterEggs texts={easterEggs}>
        <div
          className={cN(
            "relative text-stone-800 font-rubikReg h-screen overflow-hidden",
            "py-6 lg:py-12 px-8 lg:px-[8vw] 2xl:px-[calc(5rem_+_3vw)] 3xl:px-[8vw]"
          )}
        >
          <AnimatePresence initial={false}>
            {!Component.hasOwnHeader && (
              <m.div
                key="tabs"
                className="contents"
                // Arriving from a page with its own header: wait until it is covered.
                initial={{ visibility: "hidden" }}
                animate={{
                  visibility: "visible",
                  transition: { delay: PAGE_ANIM_MS / 1000, duration: 0 },
                }}
                exit={stay}
              >
                <div className="flex justify-between lg:hidden sticky z-30">
                  <Logo className="text-3xl md:text-5xl" />

                  <Counter className="ml-auto -mr-1 max-lg:flex-col max-lg:!gap-0 max-lg:!text-xs" />
                  <LanguageSwitcher className="ml-auto mr-4 [button+&]:ml-0 [button+&]:mr-1" />

                  <span className="group flex items-center justify-center">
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
                  </span>
                </div>

                <div className="flex items-center gap-x-12 lg:w-full absolute left-0 right-0 bottom-0 lg:sticky z-30 mb-4 md:mb-2 lg:mb-0">
                  <Logo className="hidden lg:flex text-5xl" />
                  <div className="flex-1">
                    <Tabs />
                  </div>
                  <Counter className="hidden lg:flex" />
                  <LanguageSwitcher className="hidden lg:flex text-lg" />
                </div>
              </m.div>
            )}
          </AnimatePresence>

          <AnimatePresence initial={false}>
            <Component
              {...pageProps}
              previousRoute={previousRoute}
              key={router.pathname}
            />
          </AnimatePresence>
          <Arrows withButtons={!Component.hasOwnHeader} />
        </div>
      </EasterEggs>
    </NavigationContext.Provider>
  )
}

export default MyApp
