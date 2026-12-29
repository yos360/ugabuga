// One pop-up a day for each visitor, whichever it is (owner, 28.12.2026: "everyone gets one, no more than that").
const KEY = 'buga-pop-day', day = () => new Date().toDateString()
export const popSeenToday = () => { try { return localStorage.getItem(KEY) === day() } catch { return true } }
export const markPop = () => { try { localStorage.setItem(KEY, day()) } catch { /* private mode */ } }
// Owner, 29.12.2026, 21:12: "all the pop-ups will be of this new game, the brain room, on both sites. Children, grown-ups, I don't care. Except in places
// where people play." The other cards stay in data/cornerCards.js and come back when this is false.
// 30.12.2026, 01:16: "bring back the pop-ups on UGABUGA only, as they were before the evening". So it is false here; Thinkabara keeps its own rule.
export const ONLY_BRAIN = false
