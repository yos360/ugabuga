import ReadingTest from './ReadingTest'
import { READING_TESTS } from '../../data/readingTestsGrade2'

export default function ReadingTestGrade2() {
  return <ReadingTest g={2} tests={READING_TESTS} count={17} />
}
