import { useState, useRef, useEffect, useCallback } from 'react'
import { Calendar, X } from 'lucide-react'
import { format } from 'date-fns'
import CalendarHeader from './CalendarHeader'
import CalendarGrid from './CalendarGrid'
import CalendarFooter from './CalendarFooter'
import TimePicker from './TimePicker'

export default function DatePicker({
  value,
  onChange,
  onApply,
  minDate,
  maxDate,
  showTime = true,
  placeholder = 'Select date and time',
  className = '',
  label,
  error,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [currentDate, setCurrentDate] = useState(() => value ? new Date(value) : new Date())
  const [selectedDate, setSelectedDate] = useState(value ? new Date(value) : null)
  const [selectedTime, setSelectedTime] = useState(
    value ? { hours: new Date(value).getHours(), minutes: new Date(value).getMinutes() } : { hours: 9, minutes: 0 }
  )
  const containerRef = useRef(null)
  const pickerRef = useRef(null)

  useEffect(() => {
    if (value) {
      const date = new Date(value)
      setSelectedDate(date)
      setCurrentDate(date)
      setSelectedTime({ hours: date.getHours(), minutes: date.getMinutes() })
    }
  }, [value])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false)
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen])

  const handleDateSelect = useCallback((date) => {
    setSelectedDate(date)
  }, [])

  const handleTimeChange = useCallback((time) => {
    setSelectedTime(time)
  }, [])

  const handlePrevMonth = useCallback(() => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev)
      newDate.setMonth(prev.getMonth() - 1)
      return newDate
    })
  }, [])

  const handleNextMonth = useCallback(() => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev)
      newDate.setMonth(prev.getMonth() + 1)
      return newDate
    })
  }, [])

  const handleMonthSelect = useCallback((month) => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev)
      newDate.setMonth(month)
      return newDate
    })
  }, [])

  const handleYearSelect = useCallback((year) => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev)
      newDate.setFullYear(year)
      return newDate
    })
  }, [])

  const handleClear = useCallback(() => {
    setSelectedDate(null)
    setSelectedTime({ hours: 9, minutes: 0 })
    onChange?.(null)
    setIsOpen(false)
  }, [onChange])

  const handleToday = useCallback(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    setCurrentDate(today)
    setSelectedDate(today)
    setSelectedTime({ hours: today.getHours(), minutes: today.getMinutes() })
  }, [])

  const handleApply = useCallback(() => {
    if (selectedDate) {
      const finalDate = new Date(selectedDate)
      finalDate.setHours(selectedTime.hours, selectedTime.minutes, 0, 0)
      onChange?.(finalDate)
      onApply?.(finalDate)
    }
    setIsOpen(false)
  }, [selectedDate, selectedTime, onChange, onApply])

  const formatDisplayValue = () => {
    if (!value) return ''
    const date = new Date(value)
    return format(date, 'dd/MM/yyyy HH:mm')
  }

  const displayValue = value ? formatDisplayValue() : ''

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`
          w-full flex items-center gap-2 px-3 py-2.5 text-sm bg-white border rounded-xl
          transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1
          ${error
            ? 'border-red-300 hover:border-red-400'
            : 'border-gray-200 hover:border-gray-300'
          }
          ${isOpen ? 'ring-2 ring-blue-500 border-blue-500' : ''}
        `}
      >
        <Calendar className={`w-4 h-4 ${displayValue ? 'text-gray-400' : 'text-gray-400'}`} />
        <span className={displayValue ? 'text-gray-900' : 'text-gray-400'}>
          {displayValue || placeholder}
        </span>
        {displayValue && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              handleClear()
            }}
            className="ml-auto p-1 hover:bg-gray-100 rounded transition-colors"
            aria-label="Clear date"
          >
            <X className="w-3.5 h-3.5 text-gray-400" />
          </button>
        )}
      </button>

      {error && (
        <p className="text-red-500 text-xs mt-1">{error}</p>
      )}

      {isOpen && (
        <div
          ref={pickerRef}
          className="absolute top-full left-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-200 z-50 animate-dropdownIn overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Date picker"
        >
          <div className="flex flex-col sm:flex-row">
            <div className="w-full sm:w-auto">
              <CalendarHeader
                currentDate={currentDate}
                onPrevMonth={handlePrevMonth}
                onNextMonth={handleNextMonth}
                onMonthSelect={handleMonthSelect}
                onYearSelect={handleYearSelect}
              />
              <CalendarGrid
                currentDate={currentDate}
                selectedDate={selectedDate}
                onDateSelect={handleDateSelect}
                minDate={minDate}
                maxDate={maxDate}
              />
            </div>

            {showTime && (
              <div className="border-t sm:border-t-0 sm:border-l border-gray-100 px-3 py-3 sm:px-4 sm:py-4 flex sm:flex-col items-center sm:items-start gap-3 sm:gap-4 bg-gray-50/30">
                <div className="text-xs font-medium text-gray-500 uppercase tracking-wide hidden sm:block">
                  Time
                </div>
                <TimePicker
                  value={selectedTime}
                  onChange={handleTimeChange}
                  onNow={handleToday}
                />
              </div>
            )}
          </div>

          <CalendarFooter
            onClear={handleClear}
            onToday={handleToday}
            onApply={handleApply}
            hasSelection={!!selectedDate}
          />
        </div>
      )}
    </div>
  )
}
