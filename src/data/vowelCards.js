// Reading cards by vowel (/printables/vowel-reading-cards): six decks of 16 pointed words.
// Decks 1–3 build on each other (a → + shva → + chirik); decks 4–6 add one new sound to those three
// and never mix it with another new sound, so they can be taught in any order.
// Every word uses only its deck's marks (tests/vowel-cards.test.mjs checks it).
// patach U+05B7, kamatz U+05B8, dagesh U+05BC, shin/sin dots U+05C1–2, shva U+05B0, chirik U+05B4,
// holam U+05B9, tsere U+05B5, segol U+05B6, kubutz U+05BB.
const A = '\u05B7\u05B8\u05BC\u05C1\u05C2', ASI = A + '\u05B0\u05B4'

export const VOWEL_DECKS = [
  { id: 'a', label: 'קמץ ופתח', marks: A, own: /[\u05B7\u05B8]/, words: ['אַבָּא', 'סַבָּא', 'דָּג', 'יָד', 'יָם', 'גַּן', 'חַג', 'הַר', 'גָּמָל', 'חָלָב', 'נָחָשׁ', 'עָנָן', 'זָהָב', 'בָּצָל', 'כַּף', 'פָּרָה'] },
  { id: 'shva', label: 'שווא', marks: A + '\u05B0', own: /\u05B0/, words: ['יַלְדָּה', 'סָבְתָא', 'פַּרְפַּר', 'מַלְכָּה', 'עַכְבָּר', 'בַּרְוָז', 'כַּלְבָּה', 'קַרְנַף', 'סַרְטָן', 'אַרְנָב', 'נְמָלָה', 'מְעָרָה', 'דְּבַשׁ', 'סַנְדָּל', 'בְּרָכָה', 'חַשְׁמַל'] },
  { id: 'i', label: 'חיריק', marks: ASI, own: /\u05B4/, words: ['אִמָּא', 'תִּיק', 'פִּיל', 'שִׁיר', 'קִיר', 'עִיר', 'סִיר', 'מִטָּה', 'שִׂמְלָה', 'גִּבְעָה', 'סִירָה', 'מִיץ', 'פָּטִישׁ', 'גְּלִידָה', 'מִטְרִיָּה', 'סַכִּין'] },
  { id: 'o', label: 'חולם', marks: ASI + '\u05B9', own: /\u05B9/, words: ['יוֹם', 'טוֹב', 'חוֹל', 'קוֹל', 'אוֹר', 'דֹּב', 'כּוֹס', 'שָׁעוֹן', 'חַלּוֹן', 'לָשׁוֹן', 'כּוֹבַע', 'שׁוֹקוֹ', 'תִּינוֹק', 'צִפּוֹר', 'מָטוֹס', 'עִפָּרוֹן'] },
  { id: 'e', label: 'צירה וסגול', marks: ASI + '\u05B5\u05B6', own: /[\u05B5\u05B6]/, words: ['יֶלֶד', 'כֶּלֶב', 'דֶּלֶת', 'לֶחֶם', 'רֶגֶל', 'גֶּשֶׁם', 'פֶּרַח', 'עֵץ', 'לֵב', 'שֵׁן', 'נֵר', 'בֵּיצָה', 'גֶּזֶר', 'סֵפֶר', 'שֶׁמֶשׁ', 'כִּסֵּא'] },
  { id: 'u', label: 'שורוק וקובוץ', marks: ASI + '\u05BB', own: /\u05BB|ו\u05BC/, words: ['סוּס', 'תּוּת', 'בֻּבָּה', 'חוּט', 'דֻּבִּי', 'עוּגָה', 'סֻכָּה', 'חֻלְצָה', 'תַּפּוּז', 'כַּדּוּר', 'שׁוּק', 'חָתוּל', 'סֻלָּם', 'לוּחַ', 'עוּגִיָּה', 'שׁוּעָל'] },
]

export const VOWEL_WORD_COUNT = VOWEL_DECKS.reduce((n, d) => n + d.words.length, 0)
