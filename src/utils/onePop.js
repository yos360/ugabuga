// One pop-up a day for each visitor, whichever it is (owner, 28.12.2026: "everyone gets one, no more than that").
const KEY = 'buga-pop-day', day = () => new Date().toDateString()
export const popSeenToday = () => { try { return localStorage.getItem(KEY) === day() } catch { return true } }
export const markPop = () => { try { localStorage.setItem(KEY, day()) } catch { /* private mode */ } }
// Owner, 29.12.2026, 21:12: "all the pop-ups will be of this new game, the brain room, on both sites. Children, grown-ups, I don't care. Except in places
// where people play." The other cards stay in data/cornerCards.js and come back when this is false.
// 30.12.2026, 01:16: "bring back the pop-ups on UGABUGA only, as they were before the evening". So it is false here; Thinkabara keeps its own rule.
export const ONLY_BRAIN = false

// Owner, 1.1.2027: "from now on only someone who stays more than 2 minutes on the site gets a pop-up". The clock is the whole
// visit (this tab), not one page. popWait() = milliseconds still to wait.
const START = 'buga-site-start', WAIT = 120000
const began = () => { try { let s = Number(sessionStorage.getItem(START)); if (!s) { s = Date.now(); sessionStorage.setItem(START, String(s)) } return s } catch { return Date.now() } }
began()
export const popWait = (now = Date.now()) => Math.max(0, WAIT - (now - began()))
// The same day: "everyone gets a pop-up that fits them: busy with a game, offer another game; busy with teachers' things, offer
// something for teachers". Pages of this visit are counted by kind (data/cornerCards.js, interest); the kind seen most wins.
const KINDS = [
  ['play', /^\/(games|online-games|sudoku|logic-puzzles|brain-games|riddles|chess|trivia|quiz|duel|board-games|card-games|dice|jokes|joke|emoji|flags|words|trick-questions|truth-or|emet-o|rare-answer|crossword|daily-crossword|word-search|rubiks-cube|eretz-ir|escape-room|game-of-the-day|buga-|bugatown|adults\/my-time|typing|tools\/(trivia|quiz|riddles|memory-test|number-memory-test|reaction-test|cps-test|eretz-ir|truth-or|spin-the-bottle|dice|coin-flip|rubiks-cube|escape-room|wheel))/],
  ['teach', /^\/(learn|classroom|teachers|math|speech|english|unseen|bagrut|tutoring|one-on-one|letters|abc|gan|vaad|parent-meetings|books|languages|dictionary|road-safety-week|tools\/(worksheet-maker|vocab-quiz-maker|crossword-maker|word-search-maker|bingo-maker|class-elections|grade-average|certificates|experiment-maker|team-generator|random-picker|scoreboard|sign-up|nakdan|nikud-keyboard|scavenger-hunt-maker))/],
  ['print', /^\/(printables|booklets|how-to-draw|crafts|origami|toddlers|signs|drawing-prompt|3d-print|tools\/drawing-prompt)/],
  ['party', /^\/(birthday|invitation|greeting|gifts|suppliers|rsvp|party|wedding|bar-mitzvah|bat-mitzvah|brit|cakes|blessings|how-many|secret-friend|treasure-hunt|scavenger-hunt|tools\/(invitation|greeting|party-calculator|album|collage|how-many|birthday|hebrew-birthday|memory-movie|photo-video|video-maker|bring-list))/],
]
export const interest = path => KINDS.find(([, re]) => re.test(path))?.[0] || ''
const LIKE = 'buga-site-like'
export function notePage(path) { const kind = interest(path); if (!kind) return; try { const m = JSON.parse(sessionStorage.getItem(LIKE) || '{}'); m[kind] = (m[kind] || 0) + 1; sessionStorage.setItem(LIKE, JSON.stringify(m)) } catch { /* private mode */ } }
export function likes() { try { const m = JSON.parse(sessionStorage.getItem(LIKE) || '{}'); return Object.keys(m).sort((a, b) => m[b] - m[a])[0] || '' } catch { return '' } }
