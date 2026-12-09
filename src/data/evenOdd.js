// Data for /math/even-odd — printable even/odd worksheets for grades 1–2. Answers are computed, never typed.
export const isEven = n => n % 2 === 0
export const parityWord = n => (isEven(n) ? 'זוגי' : 'אי־זוגי')

// Sheet 1 (grade 1): groups of dots — circle the pairs, is anyone left alone?
export const DOT_GROUPS = [4, 7, 10, 5, 8, 3, 12, 9]

// Sheet 2: numbers to sort into "the even house" and "the odd house".
export const SORT_NUMBERS = [12, 7, 30, 15, 26, 41, 8, 33, 50, 19, 64, 77, 3, 98, 0, 55]

// Sheet 3 (grade 2): bigger numbers — look only at the units digit.
export const BIG_NUMBERS = [134, 257, 400, 618, 999, 381, 572, 745]
// "Without computing to the end": is the sum even or odd?
export const SUMS = [[14, 22], [13, 25], [16, 31], [27, 40], [35, 47], [18, 9]]
// Continue the sequence by two.
export const SEQUENCES = [[2, 4, 6], [11, 13, 15], [40, 42, 44], [87, 89, 91]]

// The online sorting game: a fixed shuffled pool, so the page renders the same on server and client.
export const GAME_NUMBERS = [6, 13, 20, 9, 34, 17, 48, 25, 2, 71, 56, 39, 80, 11, 92, 63]
