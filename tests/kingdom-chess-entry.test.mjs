import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const text = p => readFileSync(new URL('../'+p,import.meta.url),'utf8')
test('existing public 3D chess game is discoverable in all relevant Hebrew game hubs',()=>{
  const component=text('src/components/games/KingdomChessBanner.jsx')
  assert.match(component,/https:\/\/crownfall-duel-il\.shostac360\.chatgpt\.site\/\?lang=he/)
  assert.match(component,/<a href=\{KINGDOM_CHESS_HE\}/)
  assert.doesNotMatch(component,/<iframe|<script/)
  for (const page of ['src/pages/chess/ChessPage.jsx','src/pages/arcade/OnlineGamesHub.jsx','src/pages/boardgames/BoardGamesHub.jsx']) {
    const source=text(page);assert.match(source,/import KingdomChessBanner/);assert.match(source,/<KingdomChessBanner \/>/)
  }
  assert.match(text('src/pages/chess/ChessPage.jsx'),/<ChessBoard /)
})
