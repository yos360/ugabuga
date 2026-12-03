import ReadingTest from './ReadingTest'
import { READING_TESTS } from '../../data/readingTestsGrade6'

export default function ReadingTestGrade6() {
  return <ReadingTest g={6} tests={READING_TESTS} count={18} />
}
