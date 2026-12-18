const feminine = new Set(['mom', 'grandma', 'sister', 'daughter', 'friend-f', 'teacher-f', 'kindergarten-teacher', 'wife', 'aunt', 'granddaughter', 'sister-in-law', 'daughter-in-law', 'niece', 'for-her', 'bat-mitzvah'])
const masculine = new Set(['dad', 'grandpa', 'brother', 'son', 'friend-m', 'husband', 'uncle', 'grandson', 'brother-in-law', 'son-in-law', 'nephew', 'for-him', 'bar-mitzvah'])
const warm = new Set(['mom', 'dad', 'grandma', 'grandpa', 'grandson', 'granddaughter', 'from-the-heart', 'meaningful'])

export function greetingPreset(slug) {
  const age = /^age-([1-9]\d{0,2})$/.exec(slug ?? '')?.[1] ?? ''
  return {
    age: age && Number(age) <= 120 ? age : '',
    gender: feminine.has(slug) ? 'girl' : masculine.has(slug) ? 'boy' : 'both',
    style: slug === 'funny' ? 'funny' : slug === 'rhymes' ? 'rhyme' : warm.has(slug) ? 'warm' : 'happy',
  }
}
