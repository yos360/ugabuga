import { useEffect, useState } from 'react'

// Israel's date as YYYY-MM-DD. Computed after mount so the prerendered snapshot never freezes "today".
export default function useToday() {
  const [today, setToday] = useState(null)
  useEffect(() => { setToday(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(new Date())) }, [])
  return today
}
