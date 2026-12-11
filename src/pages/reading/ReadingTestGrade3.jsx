import ReadingTest from './ReadingTest'
import { READING_TESTS } from '../../data/readingTestsGrade3'

export default function ReadingTestGrade3() {
  return <ReadingTest g={3} tests={READING_TESTS} count={17} />
}
