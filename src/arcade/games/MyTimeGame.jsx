// First-party HTML games are bundled as text and embedded in a same-origin srcdoc.
// Keeping them out of public HTML routes avoids duplicate index pages and preserves localStorage.
// They contain only the project's own trusted code and self-contained audio/geometry.
const games = import.meta.glob('./my-time/*.html', { eager: true, query: '?raw', import: 'default' })

export default function MyTimeGame({ slug, title }) {
  const html = games[`./my-time/${slug}.html`]
  if (!html) return <p role="alert">המשחק לא נטען. <a href="/adults/my-time">חזרה לזמן שלי</a></p>
  return <iframe
    className="arc-immersive-frame"
    srcDoc={html}
    title={title}
    allow="fullscreen; web-share; clipboard-write"
    allowFullScreen
    tabIndex={0}
    referrerPolicy="same-origin"
    style={{ display: 'block', width: '100%', minHeight: 0, flex: '1 1 auto', border: 0 }}
  />
}
