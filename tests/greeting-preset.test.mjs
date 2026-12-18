import test from 'node:test'
import assert from 'node:assert/strict'
import { greetingPreset } from '../src/utils/greetingPreset.js'

test('birthday reader starts with relevant editable choices', () => {
  assert.deepEqual(greetingPreset('grandson'), { age: '', gender: 'boy', style: 'warm' })
  assert.deepEqual(greetingPreset('mom'), { age: '', gender: 'girl', style: 'warm' })
  assert.deepEqual(greetingPreset('age-16'), { age: '16', gender: 'both', style: 'happy' })
  assert.equal(greetingPreset('funny').style, 'funny')
  assert.equal(greetingPreset('rhymes').style, 'rhyme')
})
test('unknown or invalid inputs do not prefill information', () => {
  for (const key of [null, '', 'constructor', 'age-0', 'age-121', 'age-01', 'age-2&name=abc']) {
    assert.deepEqual(greetingPreset(key), { age: '', gender: 'both', style: 'happy' })
  }
})
