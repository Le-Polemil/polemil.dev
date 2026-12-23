import Head from "next/head"

import { DOMAIN } from "@/lib"

/** The title shown in the browser tab. */
export default function PageHead({ title }: { title?: string }) {
  const suffix = `Polémil - ${DOMAIN}`

  return (
    <Head>
      <title>{title ? `${title} - ${suffix}` : suffix}</title>
    </Head>
  )
}
