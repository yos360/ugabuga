import html from './one-letter-lab-he.html?raw'

export default function OneLetterLab() {
  return <iframe title="מעבדת אות אחת — משחק מילים בעברית" srcDoc={html}
    sandbox="allow-scripts" tabIndex={0} style={{ display: 'block', width: '100%', minHeight: 0, flex: '1 1 auto', border: 0 }} />
}
