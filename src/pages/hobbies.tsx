import { InferGetStaticPropsType } from "next"

import CircularCarousel from "@/components/CircularCarousel"
import PageTitle from "@/components/PageTitle"
import PageTransition from "@/components/PageTransition"
import { getHobbies } from "@/content"
import { staticProps } from "@/content/staticProps"
import { cN } from "@/lib"
import { type IPageProps } from "@/types"

export default function Hobbies({
  previousRoute,
  page,
  hobbies,
}: IPageProps & InferGetStaticPropsType<typeof getStaticProps>) {
  return (
    <PageTransition
      headTitle={page.title}
      previousRoute={previousRoute}
      className="page:hobbies bg-greenish-400 pt-8 px-8 pb-32 lg:pb-16 lg:pt-52 lg:px-[8vw] overflow-hidden"
    >
      <main
        className={cN(
          "grid gap-x-6 md:gap-x-10 gap-y-4 lg:gap-y-8 2xl:gap-y-10",
          "template-[base]",
          "h-full overflow-x-hidden overflow-y-hidden"
        )}
      >
        <PageTitle
          className="area-[pagetitle]"
          subTitle={page.subTitle}
        >
          {page.title}
        </PageTitle>

        <CircularCarousel
          className="area-[wheel] justify-self-center"
          items={hobbies}
        />

        <div className="area-[about] bg-stone-50 m-20 p-12 rounded-xl">
          {page.detailPlaceholder}
        </div>
      </main>
    </PageTransition>
  )
}

export const getStaticProps = staticProps("hobbies", (locale) => ({
  // Only what the wheel shows: the texts are not displayed yet.
  hobbies: getHobbies(locale).map(({ key, icon }) => ({
    key,
    thumbnailIcon: icon,
  })),
}))
