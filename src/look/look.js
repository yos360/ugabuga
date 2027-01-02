// The yellow and black look of the front page on the whole site (owner, 2.1.2027 18:38: "תשלים את כל האתר שיראה ככה, גם הפוטר").
// Layout puts the answer on <main data-look>; src/look/day-look.css does the rest. One line turns it off: DAY_LOOK = false.
//   day  – yellow page, black letters        read – the same, with a paler page for long reading
//   calm – days of mourning and prayers      own  – the page has its own design (front page, home schooling, IQ test…): only the header and footer change
export const DAY_LOOK = true
const OWN = /^\/(?:$|home-classic|at-home|homeschool|iq-test|personality-test|admin|one-on-one\/(?:desk|room)|(?:en\/)?r)(?:\/|$)/
const CALM = /^\/(?:blessings|holidays\/(?:blessings|rabin))(?:\/|$)|zikaron|shoah|holocaust|tisha-?b|yom-?kippur|kaddish|yizkor|\/news\/./
const READ = /^\/(?:blog|stories|books|guides|parasha|unseen)\/.|^\/(?:about|privacy|terms|accessibility|refunds|editorial-policy)(?:\/|$)/
export const lookOf = path => (!DAY_LOOK ? undefined : path === '/' || OWN.test(path) ? 'own' : CALM.test(path) ? 'calm' : READ.test(path) ? 'read' : 'day')
