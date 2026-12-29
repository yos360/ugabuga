const DESTINATION = 'https://thinkabara.com/?utm_source=ugabuga&utm_medium=referral&utm_campaign=english_link'

export default function EnglishLanguageLink({ className, placement, children = 'English' }) {
  function recordClick() {
    if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return
    try {
      window.gtag?.('event', 'thinkabara_english_click', {
        placement,
        link_domain: 'thinkabara.com',
        transport_type: 'beacon',
      })
    } catch { /* A metrics error must not affect navigation. */ }
  }

  return (
    <a href={DESTINATION} lang="en" hrefLang="en" rel="nofollow" className={className}
      aria-label="English on Thinkabara" title="English on Thinkabara"
      onClick={recordClick} onAuxClick={event => { if (event.button === 1) recordClick() }}>
      {children}
    </a>
  )
}
