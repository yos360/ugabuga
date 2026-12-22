// Shared class lists for every board tool (name picker, group maker, morning meeting). Stored only in this browser.
import { loadClassRoster } from '../../utils/classRoster.js'
const KEY = 'ugabuga-class-lists-v1'
export const SAMPLE = ['נועה', 'איתי', 'מאיה', 'יונתן', 'תמר', 'אורי', 'שירה', 'עומר', 'ליה', 'דניאל', 'אגם', 'נועם', 'הילה', 'רון', 'יעל', 'אריאל', 'רוני', 'עידו', 'מיכל', 'גיא', 'אלה', 'יואב', 'שקד', 'עמית']
export function loadLists() {
  try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && Array.isArray(v.lists) && v.lists.length) return v } catch {}
  try { const r = loadClassRoster(); if (r.names.length) return { cur: 0, lists: [{ name: r.className || 'הכיתה שלי', names: r.names.join('\n') }] } } catch {}
  return { cur: 0, lists: [{ name: 'הכיתה שלי', names: SAMPLE.join('\n'), sample: true }] }
}
export function saveLists(v) { try { localStorage.setItem(KEY, JSON.stringify(v)) } catch {} }
export const parseNames = t => [...new Set(String(t || '').split(/\n|,|;|\t/).map(s => s.trim()).filter(Boolean))].slice(0, 300)
export function rand() { try { const u = new Uint32Array(1); crypto.getRandomValues(u); return u[0] / 4294967296 } catch { return Math.random() } }
export function shuffle(a) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
export function fullscreen(el) { try { if (document.fullscreenElement) document.exitFullscreen(); else el?.requestFullscreen?.() } catch {} }

let ac
function ctx() { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac }
export function tone(freq, start = 0, len = 0.4, type = 'sine', vol = 0.25) {
  try {
    const a = ctx(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime + start
    o.type = type; o.frequency.value = freq
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + len + 0.05)
  } catch {}
}
// Soft filtered noise (waves, applause, rain sticks).
export function noise(start = 0, len = 1, vol = 0.15, freq = 1200, q = 0.7, attack = 0.02) {
  try {
    const a = ctx(), t = a.currentTime + start, n = Math.ceil(a.sampleRate * (len + 0.1)), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0)
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain()
    src.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    src.connect(f).connect(g).connect(a.destination); src.start(t); src.stop(t + len + 0.1)
  } catch {}
}
const pluck = (f, t, len = 0.8, vol = 0.2) => { tone(f, t, len, 'sine', vol); tone(f * 2, t, len * 0.5, 'sine', vol * 0.35); tone(f * 4, t, len * 0.15, 'sine', vol * 0.12) }
// Alarm sounds — all synthesized, nothing loud or harsh.
export const SOUNDS = {
  chime: ['צלצול עדין', () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.18, 0.9, 'sine', 0.22))],
  bell: ['פעמון בית ספר', () => { for (let i = 0; i < 6; i++) tone(i % 2 ? 1320 : 1180, i * 0.12, 0.25, 'triangle', 0.18) }],
  birds: ['ציוץ ציפורים', () => { for (let i = 0; i < 5; i++) { tone(2400 + i * 120, i * 0.16, 0.08, 'sine', 0.15); tone(2900, i * 0.16 + 0.07, 0.07, 'sine', 0.12) } }],
  harp: ['נבל', () => [392, 494, 587, 784, 988].forEach((f, i) => tone(f, i * 0.1, 1.2, 'triangle', 0.16))],
  drum: ['תופים + טה-דה', () => { for (let i = 0; i < 14; i++) tone(110, i * 0.05, 0.06, 'square', 0.06); tone(523, 0.75, 0.6, 'triangle', 0.2); tone(784, 0.75, 0.9, 'triangle', 0.2) }],
  marimba: ['מרימבה', () => [523, 659, 784, 659, 1047].forEach((f, i) => pluck(f, i * 0.16, 0.5, 0.22))],
  musicbox: ['תיבת נגינה', () => [1568, 1319, 1175, 1319, 1568, 1568, 1568].forEach((f, i) => { tone(f, i * 0.22, 0.6, 'sine', 0.13); tone(f * 2, i * 0.22, 0.2, 'sine', 0.04) })],
  piano: ['פסנתר שמח', () => [[523, 0], [659, .2], [784, .4], [1047, .6], [784, .9], [1047, 1.1]].forEach(([f, t]) => { tone(f, t, 0.9, 'triangle', 0.15); tone(f / 2, t, 0.9, 'sine', 0.08) })],
  doorbell: ['Ding-dong', () => { pluck(659, 0, 1.4, 0.25); pluck(523, 0.6, 1.8, 0.25) }],
  cuckoo: ['שעון קוקייה', () => { for (let i = 0; i < 3; i++) { tone(784, i * 0.7, 0.25, 'sine', 0.2); tone(622, i * 0.7 + 0.28, 0.35, 'sine', 0.2) } }],
  gong: ['גונג רך', () => { tone(98, 0, 3.5, 'sine', 0.3); tone(147, 0, 3, 'sine', 0.14); tone(196.5, 0, 2.6, 'sine', 0.1); tone(293, 0, 1.5, 'sine', 0.05) }],
  fanfare: ['תרועת חצוצרות', () => [[392, 0, .15], [392, .18, .15], [392, .36, .15], [523, .54, .9]].forEach(([f, t, l]) => { tone(f, t, l, 'sawtooth', 0.06); tone(f, t, l, 'triangle', 0.12) })],
  levelup: ['עלייה בשלב', () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, i * 0.07, 0.18, 'square', 0.06))],
  sparkle: ['ניצוץ קסם', () => { for (let i = 0; i < 12; i++) tone(2600 - i * 120 + (i % 3) * 200, i * 0.06, 0.3, 'sine', 0.08) }],
  kitchen: ['צלצול טיימר מטבח', () => { for (let i = 0; i < 24; i++) tone(i % 2 ? 2093 : 1976, i * 0.05, 0.06, 'triangle', 0.08) }],
  waves: ['גלי ים', () => { noise(0, 2.2, 0.2, 500, 0.5, 0.9); noise(1.6, 2.2, 0.16, 650, 0.5, 0.9) }],
  applause: ['מחיאות כפיים', () => { for (let i = 0; i < 40; i++) noise(i * 0.05 + Math.random() * 0.03, 0.08, 0.12, 1500 + Math.random() * 1500, 1.2, 0.005) }],
  none: ['שקט (הבהוב בלבד)', () => {}],
}
export function playSound(k) { (SOUNDS[k] || SOUNDS.chime)[1]() }
