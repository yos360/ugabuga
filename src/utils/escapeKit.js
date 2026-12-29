import { buildEscapeAdventure } from '../data/escapeAdventure.js'
// Pages of a printed kit: the facilitator sheet, one card for each stage and the team certificate.
export const kitPages = steps => steps + 2
export const easyKit = room => buildEscapeAdventure(room, 'easy', 0)
export const easyKitPages = room => kitPages(easyKit(room).steps.length)
