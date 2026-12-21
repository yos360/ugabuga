import html from './word-beacon-he.html?raw'

export default function WordBeacon() {
  return <iframe title="מגדלור המילים — משחק קוביות אותיות בעברית" srcDoc={html}
    sandbox="allow-scripts" tabIndex={0} style={{ display: 'block', width: '100%', minHeight: 0, flex: '1 1 auto', border: 0 }} />
}
