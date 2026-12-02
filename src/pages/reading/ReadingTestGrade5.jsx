import ReadingTest from './ReadingTest'
import { READING_TESTS } from '../../data/readingTestsGrade5'

export default function ReadingTestGrade5() {
  return <ReadingTest g={5} tests={READING_TESTS} count={19} />
}
