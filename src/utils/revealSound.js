// The music before the result of the IQ test (owner, 29.12.2026: "music that goes up, before the result is shown"). Our own composition, made here in code:
// nothing is loaded and nothing is copied. The same file lives in both sites (Thinkabara src/iq, UGABUGA src/utils); change both.
// rise(seconds) starts it, and lands on a bright chord when the seconds are over. It returns stop(). The choice of silence is remembered.
const KEY = 'iq-sound'
export const soundOn = () => { try { return localStorage.getItem(KEY) !== '0' } catch { return true } }
export const setSound = on => { try { localStorage.setItem(KEY, on ? '1' : '0') } catch { /* private mode */ } }
export function rise(seconds = 5) {
  let ac
  try { ac = new (window.AudioContext || window.webkitAudioContext)() } catch { return () => {} }
  if (ac.state === 'suspended') ac.resume().catch(() => {})
  const out = ac.createGain(), press = ac.createDynamicsCompressor(), t0 = ac.currentTime + 0.05, end = t0 + seconds, hz = n => 440 * 2 ** ((n - 69) / 12)
  out.gain.value = 0.42; out.connect(press); press.connect(ac.destination)
  const note = (type, n, t, d, v, cut) => {
    const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter()
    o.type = type; o.frequency.value = hz(n); f.type = 'lowpass'; f.frequency.value = cut
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0008, t + d)
    o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.05)
  }
  // Strings that open slowly, and a low pulse that comes closer together.
  for (const n of [38, 50, 57, 62]) for (const x of [-0.06, 0.06]) {
    const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter()
    o.type = 'sawtooth'; o.frequency.value = hz(n + x); f.type = 'lowpass'; f.frequency.setValueAtTime(260, t0); f.frequency.exponentialRampToValueAtTime(3200, end)
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.055, end - 0.08); g.gain.linearRampToValueAtTime(0, end)
    o.connect(f); f.connect(g); g.connect(out); o.start(t0); o.stop(end + 0.05)
  }
  const steps = [62, 65, 69, 72, 74, 77, 81, 84, 86, 88, 89]
  let t = t0, i = 0
  while (t < end - 0.1) {
    const p = (t - t0) / seconds
    note('triangle', 38, t, 0.22, 0.25 + 0.3 * p, 420)
    note('sine', steps[Math.min(steps.length - 1, Math.floor(p * steps.length))], t, 0.3, 0.1 + 0.12 * p, 6000)
    t += 0.42 - 0.27 * p; if (++i > 60) break
  }
  // The landing: a bright D major chord.
  for (const [n, d] of [[50, 0], [57, 0], [62, 0], [66, 0], [69, 0], [74, 0.09], [78, 0.18], [81, 0.27]]) { note('triangle', n, end + d, 1.9, 0.2, 5000); note('sawtooth', n, end + d, 1.3, 0.035, 2400) }
  note('sine', 38, end, 1.1, 0.5, 300)
  let over = false
  const close = () => { if (over) return; over = true; document.removeEventListener('visibilitychange', hide); ac.close().catch(() => {}) }
  const stop = () => { if (over) return; out.gain.setTargetAtTime(0, ac.currentTime, 0.04); setTimeout(close, 250) }
  const hide = () => { if (document.hidden) stop() }
  document.addEventListener('visibilitychange', hide); setTimeout(close, (seconds + 3) * 1000)
  return stop
}
