// Prayers and blessings, days of mourning and somebody in the middle of a story or a book: nothing pops up there at all (owner, 28.12.2026:
// "I hope it doesn't pop up in bad places"). Also used for the holiday calendar box (Layout).
export const solemn = path => /^\/blessings(?:\/|$)|^\/holidays\/blessings(?:\/|$)|yom-ha-?zikaron|ha-?shoah|holocaust|tisha-?b|yom-?kippur|kaddish|yizkor|^\/(?:stories|books)\/.|^\/family\/bedtime-story|^\/(?:privacy|terms|accessibility|contact)(?:\/|$)/.test(path)
