import { InferGetStaticPropsType } from "next"
import dynamic from "next/dynamic"
import Link from "next/link"
import { useState } from "react"

import diplomaAnimation from "@/animations/diploma.json"
import Button from "@/components/Button"
import PageTitle from "@/components/PageTitle"
import PageTransition from "@/components/PageTransition"
import { getEducations, getJobs, getNavigation, getPage } from "@/content"
import Feat from "@/features/Timeline"
import { cN } from "@/lib"
import { type IPageProps } from "@/types"

// Room taken on the line, when it differs from TimelineItem's default.
const LENGTHS: Record<string, string> = {
  iut: "lg:w-40 h-28",
  license: "lg:w-12 h-28",
  freelance: "h-32 lg:h-52 lg:w-40",
  elao: "h-56 lg:h-52 lg:w-40",
}

/** Key of the last item, next to those of the content files. */
const NEXT = "next"

/** "2018-05-14" gives "Mai 2018". */
function formatMonth(date: string) {
  const month = new Date(date).toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
  return month.charAt(0).toUpperCase() + month.slice(1)
}

const Lottie = dynamic(() => import("lottie-react"), { ssr: false })
export default function JobsAndEducations({
  previousRoute,
  page,
  educations,
  jobs,
}: IPageProps & InferGetStaticPropsType<typeof getStaticProps>) {
  const [activeKey, setActiveKey] = useState<string | null>(educations[0].key)

  return (
    <PageTransition
      headTitle={page.headTitle}
      previousRoute={previousRoute}
      className="page:timeline bg-indigo-400"
    >
      <main
        className={cN(
          "grid gap-x-6 md:gap-x-10 gap-y-4 lg:gap-y-8 2xl:gap-y-10",
          "template-[base]",
          "h-full overflow-y-auto no-scrollbar",
          "px-8 lg:px-[8vw] 2xl:px-[5rem] pb-8"
        )}
      >
        <PageTitle className="area-[pagetitle]" subTitle={page.subTitle}>
          {page.title}
          <span className="ml-4 mr-2 hidden md:inline">{page.titleSuffix}</span>
          <div className="bounce-in relative ![animation-delay:0.45s]">
            <span className="remove-rounded rounded-[50%] w-1.5 md:w-2 h-1.5 md:h-2 bg-stone-50 inline-block" />
          </div>
        </PageTitle>

        <div className="area-[timeline] overflow-y-auto lg:flex lg:items-center">
          <Feat.Timeline rgbGradient="129 140 248" beforeLength="h-8 lg:flex-1">
            {educations.map(({ key, graduation, diploma }) => (
              <Feat.TimelineItem
                key={key}
                title={graduation}
                subTitle={diploma}
                subTitleColor="text-indigo-500"
                color="text-rose-500"
                size="w-72 lg:w-52"
                length={LENGTHS[key]}
                active={activeKey === key}
                onClickOnBar={() => setActiveKey(key)}
                onClose={() => setActiveKey(null)}
                className="!flex-row lg:!flex-col gap-4"
              >
                <div className="flex justify-center items-center h-full">
                  <Lottie
                    animationData={diplomaAnimation}
                    className="w-28 md:w-32 lg:w-40 my-auto -ml-8 -mr-6 lg:-my-6 lg:-ml-2"
                  />
                </div>
              </Feat.TimelineItem>
            ))}

            {jobs.map(({ key, title, startLabel, story }) => (
              <Feat.TimelineItem
                key={key}
                title={startLabel}
                subTitle={title}
                subTitleColor="text-indigo-500"
                length={LENGTHS[key]}
                active={activeKey === key}
                onClickOnBar={() => setActiveKey(key)}
                onClose={() => setActiveKey(null)}
              >
                {story.map((paragraph) => (
                  <div key={paragraph}>{paragraph}</div>
                ))}
              </Feat.TimelineItem>
            ))}

            <Feat.TimelineItem
              title={page.next.title}
              color="text-rose-500"
              size="w-80"
              length="relative h-40 lg:flex-1"
              active={activeKey === NEXT}
              onClickOnBar={() => setActiveKey(NEXT)}
              onClose={() => setActiveKey(null)}
            >
              <div key="hire-me" className="flex justify-center items-center">
                <Link href="/contact">
                  <Button
                    role="link"
                    text={page.next.button}
                    icon="north_east"
                  />
                </Link>
              </div>
            </Feat.TimelineItem>
          </Feat.Timeline>
        </div>
      </main>
    </PageTransition>
  )
}

export const getStaticProps = () => ({
  props: {
    navigation: getNavigation(),
    page: getPage("timeline"),
    educations: getEducations(),
    // Formatted here, so that the browser's language data can't change it.
    jobs: getJobs().map(({ key, title, story, dateStart }) => ({
      key,
      title,
      story,
      startLabel: formatMonth(dateStart),
    })),
  },
})
