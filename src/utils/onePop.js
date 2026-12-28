// One pop-up a day for each visitor, whichever it is (owner, 28.12.2026: "everyone gets one, no more than that").
const KEY = 'buga-pop-day', day = () => new Date().toDateString()
export const popSeenToday = () => { try { return localStorage.getItem(KEY) === day() } catch { return true } }
export const markPop = () => { try { localStorage.setItem(KEY, day()) } catch { /* private mode */ } }
