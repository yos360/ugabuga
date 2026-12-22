// Original music for the video studio, in the format of photo/music.js (synthesized in the browser: no samples, no license).
import { TRACKS as BASE } from '../photovideo/music.js'
const T = (id, name, mood, bpm, chords, drums, lead) => ({ id, name, mood, bpm, chords, drums, lead })
const NAMES = { happy: ['Bouncy day', 'Happy'], love: ['Warm hug', 'Soft'], party: ['Night party', 'Party'], vintage: ['Old radio', 'Soft'] }
export const TRACKS = [
  ...BASE.map(t => ({ ...t, name: NAMES[t.id][0], mood: NAMES[t.id][1] })),
  T('sunny', 'Sunny walk', 'Happy', 112, [[65, 69, 72], [67, 71, 74], [64, 67, 71], [69, 72, 76]], 'pop', 'box'),
  T('candy', 'Candy shop', 'Happy', 138, [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]], 'pop', 'pluck'),
  T('kids', 'Playground', 'Happy', 126, [[60, 64, 67], [60, 65, 69], [59, 62, 67], [60, 64, 67]], 'pop', 'box'),
  T('launch', 'Big launch', 'Business', 118, [[57, 60, 64], [65, 69, 72], [60, 64, 67], [67, 71, 74]], 'four', 'pluck'),
  T('office', 'Fresh start', 'Business', 104, [[60, 64, 67, 71], [62, 65, 69, 72], [57, 60, 64, 67], [55, 59, 62, 67]], 'soft', 'pluck'),
  T('steady', 'Steady steps', 'Business', 96, [[57, 60, 64], [53, 57, 60], [55, 59, 62], [57, 60, 64]], 'pop', 'bell'),
  T('neon', 'Neon drive', 'Party', 122, [[57, 60, 64], [57, 60, 64], [53, 57, 60], [55, 59, 62]], 'four', 'saw'),
  T('jump', 'Jump up', 'Party', 134, [[62, 65, 69], [58, 62, 65], [65, 69, 72], [60, 64, 67]], 'four', 'pluck'),
  T('sport', 'Game time', 'Energy', 140, [[52, 55, 59], [55, 59, 62], [50, 54, 57], [52, 55, 59]], 'four', 'saw'),
  T('action', 'Countdown', 'Energy', 128, [[50, 53, 57], [50, 53, 57], [46, 50, 53], [48, 52, 55]], 'four', 'saw'),
  T('dream', 'Slow clouds', 'Soft', 72, [[60, 64, 67, 71], [65, 69, 72, 76], [57, 60, 64, 67], [55, 59, 62, 65]], 'soft', 'bell'),
  T('stars', 'Starlight', 'Soft', 66, [[62, 65, 69, 72], [58, 62, 65, 69], [60, 64, 67, 71], [57, 60, 64, 67]], 'soft', 'bell'),
  T('memory', 'Family album', 'Soft', 80, [[60, 64, 67], [59, 62, 67], [57, 60, 64], [53, 57, 60]], 'brush', 'box'),
  T('winter', 'Winter bells', 'Holiday', 108, [[60, 64, 67], [65, 69, 72], [62, 65, 69], [67, 71, 74]], 'brush', 'bell'),
  T('spooky', 'Haunted hall', 'Holiday', 90, [[57, 60, 63], [56, 59, 62], [57, 60, 63], [52, 56, 59]], 'brush', 'box'),
  T('think', 'Quiet question', 'Calm', 88, [[57, 60, 64, 67], [53, 57, 60, 64], [57, 60, 64, 67], [52, 55, 59, 62]], 'soft', 'box'),
  T('study', 'Study beat', 'Calm', 78, [[62, 65, 69, 72], [55, 59, 62, 65], [60, 64, 67, 71], [57, 60, 64, 67]], 'pop', 'bell'),
  T('nature', 'Green morning', 'Calm', 84, [[55, 59, 62], [60, 64, 67], [62, 66, 69], [55, 59, 62]], 'brush', 'pluck'),
]
