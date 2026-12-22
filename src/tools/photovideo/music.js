// Four original music beds, synthesized in the browser (no samples, no service, no copyright): each has a fixed
// tempo, so photos can change exactly on its beat. render(id, seconds) → AudioBuffer.
export const TRACKS = [
  { id: 'happy', bpm: 120, chords: [[60, 64, 67], [57, 60, 64], [65, 69, 72], [67, 71, 74]], drums: 'pop', lead: 'pluck' },
  { id: 'love', bpm: 84, chords: [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]], drums: 'soft', lead: 'bell' },
  { id: 'party', bpm: 128, chords: [[57, 60, 64], [53, 57, 60], [60, 64, 67], [55, 59, 62]], drums: 'four', lead: 'saw' },
  { id: 'vintage', bpm: 96, chords: [[62, 65, 69], [55, 59, 62], [60, 64, 67], [57, 61, 64]], drums: 'brush', lead: 'box' },
]
export const trackById = id => TRACKS.find(t => t.id === id) || TRACKS[0]
const hz = m => 440 * 2 ** ((m - 69) / 12)

function env(ctx, node, t, a, d, peak) {
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d)
  node.connect(g); return g
}
function tone(ctx, out, type, f, t, a, d, peak, detune = 0) {
  const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = detune
  env(ctx, o, t, a, d, peak).connect(out); o.start(t); o.stop(t + a + d + 0.05)
}
function noise(ctx) {
  const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0)
  let s = 7; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 2147483647) * 2 - 1 }
  return b
}
function hit(ctx, out, nb, t, freq, d, peak, q = 1) {
  const src = ctx.createBufferSource(); src.buffer = nb
  const f = ctx.createBiquadFilter(); f.type = freq > 3000 ? 'highpass' : 'bandpass'; f.frequency.value = freq; f.Q.value = q
  src.connect(f); env(ctx, f, t, 0.002, d, peak).connect(out); src.start(t); src.stop(t + d + 0.05)
}
function kick(ctx, out, t, peak = 0.9) {
  const o = ctx.createOscillator(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12)
  env(ctx, o, t, 0.003, 0.28, peak).connect(out); o.start(t); o.stop(t + 0.35)
}

export async function renderTrack(id, seconds, sampleRate = 44100) {
  const tr = typeof id === 'object' ? id : trackById(id), beat = 60 / tr.bpm, bar = beat * 4
  const ctx = new OfflineAudioContext(2, Math.ceil((seconds + 0.5) * sampleRate), sampleRate)
  const master = ctx.createGain(); master.gain.value = 0.5
  const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination)
  const nb = noise(ctx)
  // fade out over the last 1.5 seconds
  master.gain.setValueAtTime(0.5, Math.max(0, seconds - 1.5)); master.gain.linearRampToValueAtTime(0.0001, seconds)
  const bars = Math.ceil(seconds / bar)
  for (let b = 0; b < bars; b++) {
    const t0 = b * bar, ch = tr.chords[b % tr.chords.length]
    // pad
    for (const m of ch) tone(ctx, master, tr.lead === 'saw' ? 'sawtooth' : 'triangle', hz(m), t0, 0.3, bar - 0.2, tr.lead === 'saw' ? 0.035 : 0.06, b % 2 ? 4 : -4)
    // bass on beats 1 and 3
    tone(ctx, master, 'sine', hz(ch[0] - 24), t0, 0.01, beat * 1.6, 0.35); tone(ctx, master, 'sine', hz(ch[0] - 24), t0 + 2 * beat, 0.01, beat * 1.6, 0.3)
    // lead: an arpeggio of the chord, eighth notes
    for (let k = 0; k < 8; k++) {
      const t = t0 + k * beat / 2, m = ch[(k * (b % 2 ? 2 : 1)) % ch.length] + 12
      if (tr.lead === 'bell' && k % 2) continue
      const type = { pluck: 'square', bell: 'sine', saw: 'sawtooth', box: 'triangle' }[tr.lead]
      tone(ctx, master, type, hz(m + (tr.lead === 'box' ? 12 : 0)), t, 0.005, tr.lead === 'bell' ? 0.9 : 0.22, tr.lead === 'pluck' ? 0.05 : 0.08)
    }
    // drums (none in the first bar of 'love' and 'vintage': a soft start)
    for (let k = 0; k < 4; k++) {
      const t = t0 + k * beat
      if (tr.drums === 'four' || (tr.drums === 'pop' && k % 2 === 0)) kick(ctx, master, t)
      if (tr.drums === 'soft' && b > 0 && k === 0) kick(ctx, master, t, 0.5)
      if ((tr.drums === 'pop' || tr.drums === 'four') && k % 2) hit(ctx, master, nb, t, 1800, 0.16, 0.45)
      if (tr.drums === 'brush' && b > 0) hit(ctx, master, nb, t + (k % 2 ? beat * 0.16 : 0), 6000, 0.12, 0.14)
      if (tr.drums !== 'soft') { hit(ctx, master, nb, t, 8000, 0.04, 0.12); hit(ctx, master, nb, t + beat / 2, 8000, 0.04, 0.09) }
    }
  }
  return ctx.startRendering()
}
