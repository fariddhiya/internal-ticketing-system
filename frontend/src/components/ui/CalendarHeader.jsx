import { ChevronLeft, ChevronRight } from 'lucide-react'

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

export default function CalendarHeader({
  currentDate,
  onPrevMonth,
  onNextMonth,
  onMonthSelect,
  onYearSelect,
}) {
  const month = currentDate.getMonth()
  const year = currentDate.getFullYear()

  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 10 }, (_, i) => currentYear - 2 + i)

  return (
    <div className="flex items-center justify-between px-2 py-3">
      <button
        type="button"
        onClick={onPrevMonth}
        className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
        aria-label="Previous month"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <div className="flex items-center gap-1">
        <select
          value={month}
          onChange={(e) => onMonthSelect(parseInt(e.target.value))}
          className="text-sm font-semibold text-gray-900 bg-transparent border-0 cursor-pointer hover:text-blue-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 rounded-md px-1 py-0.5"
          aria-label="Select month"
        >
          {MONTHS.map((m, i) => (
            <option key={m} value={i}>{m}</option>
          ))}
        </select>

        <select
          value={year}
          onChange={(e) => onYearSelect(parseInt(e.target.value))}
          className="text-sm font-semibold text-gray-900 bg-transparent border-0 cursor-pointer hover:text-blue-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 rounded-md px-1 py-0.5"
          aria-label="Select year"
        >
          {years.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={onNextMonth}
        className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
        aria-label="Next month"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  )
}
