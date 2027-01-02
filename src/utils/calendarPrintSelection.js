// Deep links choose a format without adding another route or changing the canonical URL.
export function calendarPrintPath(year, layout, month = 1) {
  if (![2027, 2028].includes(Number(year))) return null
  const base = `/printables/calendar-${Number(year)}`
  if (layout === 'year') return `${base}?layout=year`
  if (layout === 'single' && Number.isInteger(month) && month >= 1 && month <= 12) return `${base}?layout=single&month=${month}`
  return `${base}?layout=month`
}

export function calendarPrintSelection(params, months) {
  const layout = params.get('layout')
  const view = layout === 'year' || layout === 'single' ? layout : 'month'
  const month = Number(params.get('month'))
  const idx = Number.isInteger(month) && month >= 1 && month <= 12
    ? months.findIndex(([, m]) => m + 1 === month) : -1
  return { view, edit: Math.max(0, idx) }
}
