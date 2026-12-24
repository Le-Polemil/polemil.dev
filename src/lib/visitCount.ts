/** Whether the visitor accepts to be counted. Browser only. */

const REFUSAL = "visit-count=off"
const MAX_AGE = 60 * 60 * 24 * 395 // 13 months

export const hasRefused = () => document.cookie.split("; ").includes(REFUSAL)

/** Do Not Track or Global Privacy Control, set in the browser for every site. */
export const isRefusedByBrowser = () =>
  navigator.doNotTrack === "1" ||
  !!(navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl

export function setRefused(isRefused: boolean) {
  document.cookie = `${REFUSAL}; path=/; max-age=${
    isRefused ? MAX_AGE : 0
  }; samesite=lax`
}
