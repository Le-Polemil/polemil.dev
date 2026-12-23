// CommonJS, so that next.config.js can read the list too.

/** Languages of the site. The first one is complete: the others fall back to it. */
const LOCALES = /** @type {const} */ (["fr", "en", "ru"])
const DEFAULT_LOCALE = LOCALES[0]

module.exports = { LOCALES, DEFAULT_LOCALE }
