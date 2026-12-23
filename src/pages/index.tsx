import { motion as m } from "framer-motion"
import { InferGetStaticPropsType } from "next"

import { container, fadeInItem } from "@/animations/pageContainer"

import PageTitle from "@/components/PageTitle"
import PageTransition from "@/components/PageTransition"
import Title from "@/components/Title"
import { staticProps } from "@/content/staticProps"
import Feat from "@/features/Profile"
import { AUTHOR, cN } from "@/lib"
import { type IPageProps } from "@/types"

export default function Profile({
  previousRoute,
  page,
}: IPageProps & InferGetStaticPropsType<typeof getStaticProps>) {
  return (
    <PageTransition
      headTitle={page.headTitle}
      previousRoute={previousRoute}
      className="page:profile bg-orange-300"
      paddingHorizontal=""
    >
      <m.main
        variants={container}
        initial="hidden"
        animate="show"
        className={cN(
          "grid gap-x-4 sm:gap-x-6 lg:gap-x-8",
          "template-[base] lg:template-[lg]",
          "px-[--page-px] pb-8",
          "h-full overflow-x-hidden overflow-y-auto no-scrollbar"
        )}
      >
        <PageTitle className="area-[pagetitle]">
          <div className="group flex gap-3">
            <div>{page.title}</div>
            <div className="group-hover:tilt-shake">?</div>
          </div>
        </PageTitle>

        <Feat.Picture className="area-[photo]" photo={page.photo} />

        <m.div
          variants={fadeInItem}
          className="area-[name] flex items-start lg:hidden"
        >
          <Title.h1 className="flex flex-col gap-x-2 whitespace-nowrap">
            {AUTHOR.firstname}
            <span className="text-4xl sm:text-5xl md:text-6xl text-white">
              {AUTHOR.lastname}
            </span>
          </Title.h1>
        </m.div>

        <Feat.Languages className="area-[flags] lg:area-[main]" langs={page.langs} />

        <Feat.Ground className="area-[ground]" />

        <Feat.ContactMe
          className="area-[mailBtn] my-4 lg:my-0"
          text={page.contactLink}
        />

        <Feat.Digest
          className="area-[digest] lg:area-[main]"
          digest={page.digest}
          links={page.links}
        />

        <Feat.Stats className="area-[stats]" stats={page.stats} />
      </m.main>
    </PageTransition>
  )
}

export const getStaticProps = staticProps("profile")
