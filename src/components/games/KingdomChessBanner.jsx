// This is the owner's existing public 3D chess game. It has its own live-room
// server, so open the original game directly rather than copying it into an iframe.
export const KINGDOM_CHESS_HE = 'https://crownfall-duel-il.shostac360.chatgpt.site/?lang=he'
export default function KingdomChessBanner() {
  return (
    <a href={KINGDOM_CHESS_HE} rel="external" data-full-page className="mx-auto mb-5 flex max-w-5xl flex-wrap items-center gap-3 rounded-3xl border-2 border-[#d3ac61] bg-[#182235] p-4 text-[#fff7e5] shadow-lg no-underline hover:bg-[#253248] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b08738] sm:flex-nowrap">
      <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-2xl border border-[#d3ac61] bg-[#2b3443] text-3xl text-[#ffdc91]">♜</span>
      <span className="min-w-0 flex-1">
        <strong className="block text-xl font-black text-[#ffdc91]">ממלכת השחמט בתלת־ממד</strong>
        <span className="mt-1 block text-sm text-[#fff7e5] sm:text-base">לוח חי וכלים מונפשים. שחקו נגד המחשב או הזמינו חבר לדו־קרב אונליין משני מכשירים.</span>
      </span>
      <span className="w-full rounded-xl bg-[#f4ce82] px-4 py-3 text-center font-bold text-[#241b13] sm:w-auto">שחקו בתלת־ממד</span>
    </a>
  )
}
