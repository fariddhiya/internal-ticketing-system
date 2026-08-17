import { useEffect, useRef } from 'react'

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

export default function CalendarGrid({
  currentDate,
  selectedDate,
  onDateSelect,
  minDate,
  maxDate,
}) {
  const gridRef = useRef(null)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const firstDayOfMonth = new Date(year, month, 1)
  const lastDayOfMonth = new Date(year, month + 1, 0)
  const startingDay = firstDayOfMonth.getDay()
  const totalDays = lastDayOfMonth.getDate()

  const prevMonth = new Date(year, month, 0)
  const prevMonthDays = prevMonth.getDate()

  const cells = []

  for (let i = startingDay - 1; i >= 0; i--) {
    const day = prevMonthDays - i
    cells.push({
      date: new Date(year, month - 1, day),
      day,
      isCurrentMonth: false,
    })
  }

  for (let day = 1; day <= totalDays; day++) {
    cells.push({
      date: new Date(year, month, day),
      day,
      isCurrentMonth: true,
    })
  }

  const remainingCells = 42 - cells.length
  for (let day = 1; day <= remainingCells; day++) {
    cells.push({
      date: new Date(year, month + 1, day),
      day,
      isCurrentMonth: false,
    })
  }

  const isDisabled = (date) => {
    if (minDate && date < minDate) return true
    if (maxDate && date > maxDate) return true
    return false
  }

  const isToday = (date) => {
    return date.getTime() === today.getTime()
  }

  const isSelected = (date) => {
    if (!selectedDate) return false
    return (
      date.getDate() === selectedDate.getDate() &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getFullYear() === selectedDate.getFullYear()
    )
  }

  const handleKeyDown = (e, date, index) => {
    let newDate = null

    switch (e.key) {
      case 'ArrowUp':
        e.preventDefault()
        newDate = new Date(date)
        newDate.setDate(date.getDate() - 7)
        break
      case 'ArrowDown':
        e.preventDefault()
        newDate = new Date(date)
        newDate.setDate(date.getDate() + 7)
        break
      case 'ArrowLeft':
        e.preventDefault()
        newDate = new Date(date)
        newDate.setDate(date.getDate() - 1)
        break
      case 'ArrowRight':
        e.preventDefault()
        newDate = new Date(date)
        newDate.setDate(date.getDate() + 1)
        break
      case 'Enter':
      case ' ':
        e.preventDefault()
        if (!isDisabled(date)) {
          onDateSelect(date)
        }
        break
      default:
        return
    }

    if (newDate && !isDisabled(newDate)) {
      const newIndex = cells.findIndex(
        (c) =>
          c.date.getDate() === newDate.getDate() &&
          c.date.getMonth() === newDate.getMonth() &&
          c.date.getFullYear() === newDate.getFullYear()
      )
      if (newIndex !== -1 && gridRef.current) {
        const buttons = gridRef.current.querySelectorAll('button')
        if (buttons[newIndex]) {
          buttons[newIndex].focus()
        }
      }
    }
  }

  useEffect(() => {
    if (selectedDate) {
      const selectedIndex = cells.findIndex(
        (c) =>
          c.date.getDate() === selectedDate.getDate() &&
          c.date.getMonth() === selectedDate.getMonth() &&
          c.date.getFullYear() === selectedDate.getFullYear()
      )
      if (selectedIndex !== -1 && gridRef.current) {
        const buttons = gridRef.current.querySelectorAll('button')
        if (buttons[selectedIndex]) {
          buttons[selectedIndex].focus()
        }
      }
    }
  }, [selectedDate, cells])

  return (
    <div ref={gridRef} className="px-3 pb-2">
      <div className="grid grid-cols-7 gap-0.5 mb-1">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="h-8 flex items-center justify-center text-xs font-medium text-gray-400 uppercase"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-0.5" role="grid" aria-label="Calendar">
        {cells.map((cell, index) => {
          const disabled = isDisabled(cell.date)
          const todayCell = isToday(cell.date)
          const selected = isSelected(cell.date)

          return (
            <button
              key={index}
              type="button"
              onClick={() => !disabled && onDateSelect(cell.date)}
              onKeyDown={(e) => handleKeyDown(e, cell.date, index)}
              disabled={disabled}
              tabIndex={selected || (todayCell && !selectedDate) ? 0 : -1}
              className={`
                relative h-9 w-full rounded-lg text-sm font-medium transition-all duration-150
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1
                ${!cell.isCurrentMonth ? 'text-gray-300' : ''}
                ${cell.isCurrentMonth && !disabled ? 'text-gray-700 hover:bg-gray-100' : ''}
                ${disabled ? 'text-gray-300 cursor-not-allowed' : ''}
                ${todayCell && !selected ? 'font-bold text-blue-600' : ''}
                ${todayCell && !selected ? 'after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1 after:h-1 after:bg-blue-500 after:rounded-full' : ''}
                ${selected ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md' : ''}
              `}
              aria-label={cell.date.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
              aria-selected={selected}
            >
              {cell.day}
            </button>
          )
        })}
      </div>
    </div>
  )
}
