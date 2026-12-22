// התמונה של בוגה טרמפ: שלוש עוגות קטנות בדרך לבית הספר. מצויר כאן, בלי ציור מבחוץ.
const Cake = ({ x, y, s = 1, top = '#ff8fab', body = '#ffd9a0' }) => <g transform={`translate(${x} ${y}) scale(${s})`}>
  <path d="M0-46v-12" stroke="#1c6dd0" strokeWidth="5" /><path d="M0-72q8 9 0 15q-8-6 0-15" fill="#ffb703" />
  <rect x="-32" y="-24" width="64" height="54" rx="12" fill={body} /><path d="M-36-22q0-24 36-24t36 24q0 11-9 11t-9-7q0 14-9 14t-9-12q0 10-9 10t-9-12q0 13-9 13t-9-7q0-10-10-10z" fill={top} />
  <circle cx="-12" cy="4" r="4.5" fill="#2a1d12" /><circle cx="12" cy="4" r="4.5" fill="#2a1d12" /><path d="M-8 13q8 8 16 0" fill="none" stroke="#2a1d12" strokeWidth="3" strokeLinecap="round" /><g fill="#fff"><circle cx="-14" cy="-32" r="3" /><circle cx="6" cy="-37" r="3" /><circle cx="19" cy="-28" r="3" /></g>
</g>
export default function CarpoolArt() {
  return <svg className="cp-hero" viewBox="0 0 760 270" role="img" aria-label="שלוש עוגות קטנות נוסעות יחד לבית הספר ברכב כתום">
    <rect width="760" height="270" fill="#cdeaf7" /><circle cx="655" cy="55" r="30" fill="#ffd166" />
    <g fill="#fff"><ellipse cx="520" cy="52" rx="46" ry="15" /><ellipse cx="545" cy="40" rx="28" ry="17" /><ellipse cx="300" cy="36" rx="40" ry="12" /></g>
    <path d="M0 165q130-62 270-14t260-8 230 10v60H0z" fill="#a8d5a2" /><path d="M0 188q200-34 400-8t360-10v45H0z" fill="#7fbf86" />
    <g><rect x="42" y="98" width="150" height="104" fill="#f4a261" /><path d="M32 100 117 52l85 48z" fill="#c1440e" /><rect x="100" y="152" width="34" height="50" fill="#7a3b12" /><g fill="#fff6e5"><rect x="58" y="118" width="26" height="24" /><rect x="150" y="118" width="26" height="24" /><circle cx="117" cy="86" r="12" /></g><path d="M117 79v7h5" fill="none" stroke="#7a3b12" strokeWidth="2.5" /><path d="M117 52V26" stroke="#7a3b12" strokeWidth="4" /><path d="M117 26h30l-7 8 7 8h-30z" fill="#11806b" /></g>
    <g><rect x="690" y="140" width="12" height="60" fill="#8a5a2b" /><circle cx="696" cy="122" r="36" fill="#4f9d69" /><circle cx="674" cy="140" r="22" fill="#5fae78" /></g>
    <rect y="204" width="760" height="66" fill="#3d4a57" /><g className="dash" fill="#ffd166">{Array.from({ length: 11 }, (_, i) => <rect key={i} x={i * 80 - 80} y="236" width="42" height="6" rx="3" />)}</g>
    <g className="car">
      <path d="M322 128q12-58 66-60h118q42 2 62 60z" fill="#d9480f" /><path d="M337 128q12-44 54-46h50v46zM453 82h50q32 2 46 46h-96z" fill="#e8f7ff" />
      <clipPath id="cpwin"><path d="M337 128q12-44 54-46h50v46zM453 82h50q32 2 46 46h-96z" /></clipPath>
      <g clipPath="url(#cpwin)"><Cake x={398} y={116} s={0.78} /><Cake x={480} y={118} s={0.6} top="#8ecae6" /><Cake x={526} y={122} s={0.5} top="#a7e08f" /></g>
      <rect x="268" y="124" width="328" height="62" rx="26" fill="#f28c28" /><path d="M447 128v54M330 128v54" stroke="#d9480f" strokeWidth="3" /><rect x="420" y="140" width="18" height="5" rx="2" fill="#fff" /><rect x="542" y="140" width="18" height="5" rx="2" fill="#fff" opacity="0" />
      <circle cx="282" cy="146" r="9" fill="#fff3bf" /><rect x="582" y="138" width="12" height="16" rx="4" fill="#c92a2a" /><rect x="262" y="168" width="340" height="12" rx="6" fill="#8a3a0c" />
      <rect x="470" y="50" width="34" height="19" rx="5" fill="#11806b" /><rect x="510" y="54" width="27" height="15" rx="4" fill="#1c6dd0" /><path d="M455 69h95" stroke="#5b3416" strokeWidth="4" />
    </g>
    {[340, 524].map(x => <g key={x}><circle cx={x} cy="190" r="29" fill="#1d1d1f" /><g className="w"><circle cx={x} cy="190" r="15" fill="#e9ecef" /><path d={`M${x - 13} 190h26M${x} 177v26`} stroke="#868e96" strokeWidth="4" /></g></g>)}
  </svg>
}
