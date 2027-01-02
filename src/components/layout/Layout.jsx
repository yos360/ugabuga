import { lazy, Suspense, useEffect, useState } from 'react'
// Lazy: shown only after a share to Classroom, and the entry sits at its 150 KB budget.
const ClassroomOffer = lazy(() => import('./ClassroomOffer'))
const SponsorBanner = lazy(() => import('../ui/SponsorBanner'))
const RequestBanner = lazy(() => import('../ui/RequestBanner'))
const RsvpOffer = lazy(() => import('../ui/RsvpOffer'))
// Birthday, greeting, bar/bat mitzvah and wedding pages get the free-RSVP offer (not the RSVP / invitation pages themselves, kids zone or English).
const RSVP_OFFER = /(birthday|greeting|yom-huledet|party|mitzv|wedding|henna|\/brit(?:\/|$)|^\/cakes(?:\/|$))/i
const RSVP_OFFER_SKIP = /^\/(?:rsvp|r|kids|en|admin|embed|play|live|birthday-invitation|invitation|party-album)(?:\/|$)/
// The corner pop-up (ui/CornerCard, texts in data/cornerCards.js) is offered on every page except these: the test itself, the kids zone,
// English, admin, embeds, live games, the classroom board and RSVP pages (they have their own offer).
const CORNER_SKIP = /^\/(?:iq-test|kids|en|admin|embed|play|live|classroom|rsvp|r|hw|q|l|hr|t|g|w|duel)(?:\/|$)|^\/hanukkiah\/./
// Pages people come to read: their first paragraph is the thing itself, so it is never shortened on phones (see phone-top.css).
const READING_PAGE = /^\/(?:blog|news|guides|ideas|parasha|blessings|holidays\/blessings|about|contact|privacy|terms|accessibility|refunds|faq|courses|admin|account|jokes|riddles|unseen|board|suppliers)(?:\/|$)|^\/(?:stories|books)\/./
const CornerCard = lazy(() => import('../ui/CornerCard'))
// Every holiday page offers the holiday reminders calendar in that corner first (owner 22.12.2026).
const HOLIDAY_PAGE = /holiday|hanuk|dreidel|tu-?bishvat|purim|pesach|passover|haatzmaut|lag-?baomer|shavuot|rosh-?hashana|yom-?kippur|sukkot|sigd/
const HolidayCalendarPop = lazy(() => import('../holidays/HolidayCalendarPop'))
const rsvpOfferWanted =path => RSVP_OFFER.test(path) && !RSVP_OFFER_SKIP.test(path)
// Lazy (with PresentMode below): shown only after mount, and the entry sits at its 150 KB budget.
const ChannelBar = lazy(() => import('../ui/ChannelBar'))
// Lazy too: a once-a-day greeting for visitors who came back on another day.
const WelcomeBack = lazy(() => import('../ui/WelcomeBack'))
// Lazy: shown only after mount, and its product table (~23 KB) kept the entry over budget.
const AffiliatePicks = lazy(() => import('../ui/AffiliatePicks'))
import './phone-top.css'
import { useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import ReturnNavigation from './ReturnNavigation'
const EnglishLayout = lazy(() => import('../../en/EnglishLayout'))
// Footer is below the min-height screen content; load it separately so page entry stays within budget.
const Footer = lazy(() => import('./Footer'))
import { COLLAGE_PROMO_PATHS } from '../../data/collagePromoPaths'
const CollageSpotlight = lazy(() => import('../home/CollageSpotlight'))
import ScrollToTop from './ScrollToTop'
const RecentActivity = lazy(() => import('./RecentActivityWidget'))
const PrintQrFallback = lazy(() => import('./PrintQrFallback'))
const PrintFollowUp = lazy(() => import('../print/PrintFollowUp'))
// Lazy: shown only after mount, and the entry sits at its 150 KB budget.
const WhatsAppShare = lazy(() => import('./WhatsAppShare'))
const NoVoiceNotice = lazy(() => import('./NoVoiceNotice'))
const MobilePrintBar = lazy(() => import('./MobilePrintBar'))
import PrintPreviewFigure from './PrintPreviewFigure'
const SiteChatWidget = lazy(() => import('../chat/SiteChatWidget'))

// Lazy: its situation table (greetings, combos) should not ride in the main bundle.
const EmojiRelated = lazy(() => import('../../emoji/EmojiRelated'))
// "How it works" video under tool pages. Lazy along with its data (src/data/videos.js grows daily and
// must stay out of the entry); it renders nothing on pages without a video.
const ToolVideos = lazy(() => import('./ToolVideos'))
const PresentMode = lazy(() => import('./PresentMode'))
import { usePresentMode } from '../../utils/presentMode'
import { creatorTool, installCreationCapture } from '../../utils/creations'
import { KidsLockGate } from './KidsLockCore'
import ReportContent, { isUgcPath } from './ReportContent'
const PageFeedback = lazy(() => import('./PageFeedback'))
import { feedbackEligible } from '../../utils/feedbackPages'
import { ONLY_BRAIN, notePage } from '../../utils/onePop'
import { lookOf } from '../../look/look'
const HubScene = lazy(() => import('../../look/HubScene'))

export default function Layout({ children }) {
  // Only mount RecentActivity AFTER hydration. The old `!window.__PRERENDER__`
  // check evaluated to false during Playwright prerender (widget omitted from
  // the snapshot) but to true in the browser (widget wanted on first render) —
  // that mismatch made React 19 bail out of hydration on every page, killing
  // every onClick handler in the tree. `mounted` is false on the very first
  // client render (matching the snapshot), then flips to true after useEffect
  // runs, so the widget mounts cleanly with no mismatch.
  const { pathname } = useLocation()
  const [mounted, setMounted] = useState(false)
  const { on: presenting } = usePresentMode()
  useEffect(() => {
    setMounted(true)
    installCreationCapture()
  }, [])
  // What this visitor is busy with, for a pop-up that fits (owner, 1.1.2027; utils/onePop.js).
  useEffect(() => { notePage(pathname) }, [pathname])
  // No ads while a game is running (utils/playQuiet.js).
  useEffect(() => {
    let stop = null, gone = false
    import('../../utils/playQuiet').then(m => { if (!gone) stop = m.watchPlay(pathname) }).catch(() => {})
    return () => { gone = true; stop?.() }
  }, [pathname])
  // The chat widget loads on the home page; anywhere else it loads the first time a page asks to open
  // it ("send us a request" buttons), and gets that request once it's ready.
  const [chatWanted, setChatWanted] = useState(false)
  useEffect(() => {
    const want = event => { if (!document.querySelector('.site-chat')) window.__bugaChatPending = event.detail || {}; setChatWanted(true) }
    window.addEventListener('buga-chat-open', want)
    return () => window.removeEventListener('buga-chat-open', want)
  }, [])
  // On printable pages, Ctrl/Cmd+P opens the site's own print preview and prints from it — the raw page
  // (thumbnails, buttons, settings) is not what anyone wants on paper.
  useEffect(() => {
    const onKey = e => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.key.toLowerCase() !== 'p' || document.querySelector('dialog[open]')) return
      const main = document.querySelector('[data-print-main]:not(:disabled)')
      if (!main) return
      e.preventDefault()
      main.click()
      setTimeout(() => document.querySelector('.buga-print-toolbar button:last-of-type')?.click(), 400)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  // Phones: long opening paragraphs give way to the thing itself; pages load in parts, so look again a few times.
  useEffect(() => {
    const main = document.getElementById('site-content'); if (!main || window.__PRERENDER__) return undefined
    if (!window.matchMedia?.('(max-width: 640px)').matches) return undefined
    let timers = [], open, live = true
    import('../../utils/shortIntro').then(m => {
      if (!live) return
      open = m.openIntro
      timers = [0, 150, 500, 1200, 2500].map(t => setTimeout(() => m.shortenIntro(document.getElementById('site-content')), t))
      document.addEventListener('click', open)
    }).catch(() => {})
    return () => { live = false; timers.forEach(clearTimeout); if (open) document.removeEventListener('click', open) }
  }, [pathname])
  // The page inside a frame on another site (/embed/<page>, server/embed-any.js): only the page itself.
  if (window.__EMBED__) return <main id="site-content" tabIndex={-1} data-tight="" {...(pathname.startsWith('/en/') ? { lang: 'en', dir: 'ltr' } : {})}>{children}</main>
  // A live game is a focused, full-screen experience on phones and projectors.
  // Keep the site navigation, newsletter and footer outside the host/player session.
  if (['/en/travel/play','/en/travel/offline'].includes(pathname)) return <main id="site-content" tabIndex={-1}>{children}</main>
  if (['/travel/play', '/travel/offline'].includes(pathname)) return <><ScrollToTop /><main id="site-content" tabIndex={-1}><KidsLockGate>{children}</KidsLockGate></main></>
  if (/^\/(?:play\/[^/]+|live\/[^/]+\/host|en\/play\/[^/]+|en\/live\/[^/]+\/host)\/?$/.test(pathname)) {
    return <><ScrollToTop /><main id="site-content" tabIndex={-1}>{children}</main></>
  }
  if (pathname === '/en' || pathname.startsWith('/en/')) return <Suspense fallback={<main id="site-content" lang="en" dir="ltr" role="status">Loading…</main>}><EnglishLayout>{children}</EnglishLayout></Suspense>
  // The owner's mini widget is meant for a tiny window: no header, footer or floating buttons.
  // Widgets embedded on other sites (/embed/timer…): just the widget. The gallery is /embed itself.
  if (pathname === '/admin/mini' || pathname.startsWith('/embed/')) return <main id="site-content">{children}</main>
  return (
    <>
      {/* Classroom projection: only the page itself (see utils/presentMode.js). */}
      {mounted && <Suspense fallback={null}><PresentMode /></Suspense>}
      {!presenting && <ScrollToTop />}
      {!presenting && <Navbar />}
      {mounted && !presenting && <Suspense fallback={null}><ChannelBar /></Suspense>}
      {mounted && !presenting && <Suspense fallback={null}><WelcomeBack quiet={ONLY_BRAIN} /></Suspense>}
      {mounted && <Suspense fallback={null}><PrintQrFallback /></Suspense>}
      {mounted && <Suspense fallback={null}><PrintFollowUp /></Suspense>}
      {mounted && !presenting && <Suspense fallback={null}><ClassroomOffer /></Suspense>}
      {/* /kids is for a child browsing alone: no share button there. */}
      {mounted && !presenting && pathname !== '/' && !/^\/kids\/?$/.test(pathname) && <Suspense fallback={null}><WhatsAppShare /></Suspense>}
      {mounted && <Suspense fallback={null}><NoVoiceNotice /></Suspense>}
      {mounted && !presenting && <Suspense fallback={null}><MobilePrintBar /></Suspense>}
      {mounted && !presenting && (pathname === '/' || chatWanted) && <Suspense fallback={null}><SiteChatWidget /></Suspense>}
      <main id="site-content" tabIndex={-1} data-look={lookOf(pathname)} data-tight={READING_PAGE.test(pathname) ? undefined : ''} className="min-h-screen">{mounted && !presenting && lookOf(pathname) === 'day' && <Suspense fallback={null}><HubScene pathname={pathname} /></Suspense>}{!presenting && <ReturnNavigation />}{mounted ? <KidsLockGate>{children}</KidsLockGate> : children}{mounted && !presenting && COLLAGE_PROMO_PATHS.test(pathname) && <Suspense fallback={null}><CollageSpotlight compact place={pathname.split('/')[1]} /></Suspense>}</main>
      {!presenting && pathname !== '/' && <Suspense fallback={null}><ToolVideos key={pathname} pathname={pathname} /></Suspense>}
      {mounted && !presenting && feedbackEligible(pathname) && <Suspense fallback={null}><PageFeedback key={pathname} pathname={pathname} /></Suspense>}
      {mounted && !presenting && isUgcPath(pathname) && <ReportContent />}
      {/* Personal tools send what was created to the owner's report: say so where it happens. */}
      {mounted && creatorTool(pathname) && <p className="no-print no-present mx-auto max-w-3xl px-4 pb-6 text-center text-xs text-[var(--muted-foreground)]">✍️ מה שיוצרים כאן נשמר אצלנו (בלי מספרי טלפון וכתובות) כדי לשפר את הכלים, ונמחק אחרי 90 יום. <a href="/privacy" className="underline">מדיניות הפרטיות</a></p>}
      {mounted && !presenting && !CORNER_SKIP.test(pathname) && (ONLY_BRAIN || !rsvpOfferWanted(pathname)) && <Suspense fallback={null}>{HOLIDAY_PAGE.test(pathname) && !ONLY_BRAIN ? <HolidayCalendarPop key={pathname} pathname={pathname} /> : <CornerCard key={pathname} pathname={pathname} />}</Suspense>}
      {mounted && !presenting && rsvpOfferWanted(pathname) &&<Suspense fallback={null}><RsvpOffer pathname={pathname} /></Suspense>}
      {!presenting && <Suspense fallback={null}><EmojiRelated pathname={pathname} /></Suspense>}
      <PrintPreviewFigure pathname={pathname} />
      {/* Sponsored card on matching topic pages (the home page places its own between sections). */}
      {mounted && !presenting && pathname !== '/' && <div className="px-4"><Suspense fallback={null}><AffiliatePicks /></Suspense><Suspense fallback={null}><SponsorBanner /></Suspense><Suspense fallback={null}><RequestBanner key={pathname} /></Suspense></div>}
      {/* Owner, 23.12.2026: today's visitors sit quietly above the footer, not over the page. */}
      {mounted && !presenting && <Suspense fallback={null}><RecentActivity /></Suspense>}
      {!presenting && <Suspense fallback={<div data-footer-loading="" aria-hidden="true" />}><Footer /></Suspense>}
    </>
  )
}
