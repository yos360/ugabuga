// "קַר!" — a winter story for grade 1 (/letters/winter-story-few-letters), written for pupils on the autism
// spectrum and early readers who know only six letters: א ב מ ק ר ת (final ם counts as מ).
// Every word in the story, the sentence bank, the word cards and the sequencing cards uses only those letters
// and nikud — no ה, ו or י (tests/winter-letters-story.test.mjs checks it). Questions are read by an adult,
// so their wording is free; their picture options stay inside the six letters where they are words.

export const LETTERS = ['א', 'ב', 'מ', 'ק', 'ר', 'ת']

export const TITLE = 'קַר!'

// [picture, sentence] — one short sentence per line, repetition on purpose.
export const STORY = [
  ['🛏️', 'רָם קָם.'],
  ['🥶', 'קַר! קַר! קַר!'],
  ['📣', 'רָם קָרָא: "אַבָּא! אִמָּא! קַר!"'],
  ['👨', 'אַבָּא בָּא.'],
  ['⚡', 'בָּרָק!'],
  ['😟', 'רָם: "אַבָּא! בָּרָק!"'],
  ['🤗', 'אַבָּא אָמַר: "רָם, רַק בָּרָק."'],
  ['👩', 'אִמָּא: "רָם! תָּמָר! מָרָק!"'],
  ['🍲', 'רָם, תָּמָר, אַבָּא, אִמָּא — מָרָק.'],
  ['😊', 'רָם: "מָרָק! מָרָק! מָרָק!"'],
]

// Word cards: [picture, word, short meaning for the adult]
export const WORDS = [
  ['👦', 'רָם', 'הַיֶּלֶד בַּסִּפּוּר'],
  ['👧', 'תָּמָר', 'אֲחוֹת רָם'],
  ['👨', 'אַבָּא', ''],
  ['👩', 'אִמָּא', ''],
  ['🥶', 'קַר', 'הַהֵפֶךְ מֵחַם'],
  ['⚡', 'בָּרָק', 'אוֹר בַּשָּׁמַיִם בַּחֹרֶף'],
  ['🍲', 'מָרָק', 'אֹכֶל חַם לַחֹרֶף'],
  ['🌅', 'בֹּקֶר', 'כְּשֶׁקָּמִים'],
  ['🛏️', 'קָם', 'יָצָא מֵהַמִּטָּה'],
  ['🫖', 'קֻמְקֻם', 'מַרְתִּיחִים בּוֹ מַיִם'],
]

// More sentences to read, built from the same letters.
export const SENTENCES = [
  'רָם קָם.',
  'קַר בַּבֹּקֶר.',
  'אַבָּא בָּא.',
  'תָּמָר: "קַר!"',
  'בָּרָק! בָּרָק!',
  'רַק בָּרָק.',
  'אִמָּא: "מָרָק!"',
  'אַבָּא אָמַר: "בֹּא, רָם."',
  'רָם קָרָא: "תָּמָר!"',
  'אִמָּא: "קֻמְקֻם!"',
]

// Four pictures in story order, for the sequencing task.
export const SEQUENCE = [
  ['🥶', 'קַר!'],
  ['⚡', 'בָּרָק!'],
  ['🤗', 'רַק בָּרָק.'],
  ['🍲', 'מָרָק!'],
]

// [question (read by an adult), [[picture, option], ...three], index of the right option]
export const QUESTIONS = [
  ['מִי קָם בִּתְחִלַּת הַסִּפּוּר?', [['👦', 'רָם'], ['👨', 'אַבָּא'], ['👩', 'אִמָּא']], 0],
  ['אֵיךְ הָיָה לְרָם כְּשֶׁקָּם?', [['☀️', 'חַם'], ['🥶', 'קַר'], ['😴', 'עָיֵף']], 1],
  ['מִי בָּא כְּשֶׁרָם קָרָא?', [['👧', 'תָּמָר'], ['👩', 'אִמָּא'], ['👨', 'אַבָּא']], 2],
  ['מָה רָאָה רָם בַּשָּׁמַיִם?', [['⚡', 'בָּרָק'], ['🌙', 'יָרֵחַ'], ['🎈', 'בָּלוֹן']], 0],
  ['מָה אָכְלוּ כֻּלָּם?', [['🍕', 'פִּיצָה'], ['🍲', 'מָרָק'], ['🍦', 'גְּלִידָה']], 1],
  ['אֵיךְ הִרְגִּישׁ רָם בַּסּוֹף?', [['😢', 'עָצוּב'], ['😠', 'כּוֹעֵס'], ['😊', 'שָׂמֵחַ']], 2],
]

// Unpointed form, for the "בלי ניקוד" toggle and for tests.
export const plain = s => s.replace(/[֑-ׇ]/g, '')
