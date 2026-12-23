import { InferGetStaticPropsType } from "next"
import { useState } from "react"

import Button, { Colors } from "@/components/Button"
import PageTitle from "@/components/PageTitle"
import PageTransition from "@/components/PageTransition"
import { getNavigation, getPage, getStack } from "@/content"
import Feat from "@/features/Stack"
import { cN } from "@/lib"
import { IPageProps } from "@/types"

export default function Stack({
  previousRoute,
  page,
  categories,
}: IPageProps & InferGetStaticPropsType<typeof getStaticProps>) {
  const [tab, setTab] = useState(categories[0].key)

  return (
    <PageTransition
      headTitle={page.title}
      previousRoute={previousRoute}
      className="page:stack bg-blue-500 overflow-hidden"
    >
      <main
        className={cN(
          "grid gap-x-6 md:gap-x-10 gap-y-4 lg:gap-y-8 2xl:gap-y-10",
          "template-[base] lg:template-[lg]",
          "px-8 lg:px-[8vw] 2xl:px-[5rem] pb-8",
          "max-w-full h-full overflow-x-hidden overflow-y-auto no-scrollbar"
        )}
      >
        <PageTitle className="area-[pagetitle] max-w-full overflow-hidden">
          <span className="hover:[letter-spacing:0.3rem] transition-all">
            {page.title}
          </span>
        </PageTitle>

        <div className="area-[tabs] flex lg:flex-col items-stretch justify-center gap-2 sm:gap-4 md:gap-8 pt-0 pb-0 lg:py-auto overflow-hidden">
          {categories.map(({ key, name }) => (
            <Button
              key={key}
              color={Colors.BLACK}
              className={cN(
                tab === key &&
                  " !bg-stone-50  after:!border-stone-200 text-stone-800 hover:text-stone-800",
                "flex-1 lg:flex-initial text-sm"
              )}
              padding="px-3 py-2 md:px-6 md:py-4 lg:px-16 lg:py-6"
              borderless
              id={key}
              onClick={() => setTab(key)}
            >
              {name}
            </Button>
          ))}
        </div>

        <section className="area-[details] flex flex-col overflow-hidden border-4 border-dashed rounded-lg">
          <div className="w-full h-full">
            <div className="flex flex-wrap gap-4 h-full overflow-x-hidden">
              <Feat.Techs key={tab} data={categories.find(({ key }) => key === tab)} />
            </div>
          </div>
        </section>
      </main>
    </PageTransition>
  )
}

export const getStaticProps = () => ({
  props: {
    navigation: getNavigation(),
    page: getPage("stack"),
    categories: getStack(),
  },
})
