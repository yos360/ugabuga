import ReadingTest from './ReadingTest'
import { READING_TESTS } from '../../data/readingTestsGrade4'

export default function ReadingTestGrade4() {
  return <ReadingTest g={4} tests={READING_TESTS} count={18} />
}
