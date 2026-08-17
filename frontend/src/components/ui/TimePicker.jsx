import { useState, useRef, useEffect } from 'react'
import { Clock } from 'lucide-react'

const HOURS = Array.from({ length: 24 }, (_, i) => i)
const MINUTES = [0, 15, 30, 45]

const QUICK_TIMES = [
  { label: 'Now', value: null },
  { label: '09:00', value: { hours: 9, minutes: 0 } },
  { label: '12:00', value: { hours: 12, minutes: 0 } },
  { label: '17:00', value: { hours: 17, minutes: 0 } },
]

export default function TimePicker({
  value,
  onChange,
  onNow,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [hours, setHours] = useState(value?.hours ?? 9)
  const [minutes, setMinutes] = useState(value?.minutes ?? 0)
  const hoursRef = useRef(null)
  const minutesRef = useRef(null)

  useEffect(() => {
    if (value) {
      setHours(value.hours)
      setMinutes(value.minutes)
    }
  }, [value])

  const handleHoursChange = (h) => {
    setHours(h)
    onChange?.({ hours: h, minutes })
  }

  const handleMinutesChange = (m) => {
    setMinutes(m)
    onChange?.({ hours, minutes: m })
  }

  const handleQuickTime = (quick) => {
    if (quick.label === 'Now') {
      const now = new Date()
      const h = now.getHours()
      const m = Math.floor(now.getMinutes() / 15) * 15
      setHours(h)
      setMinutes(m)
      onChange?.({ hours: h, minutes: m })
      onNow?.()
    } else if (quick.value) {
      setHours(quick.value.hours)
      setMinutes(quick.value.minutes)
      onChange?.({ hours: quick.value.hours, minutes: quick.value.minutes })
    }
    setIsOpen(false)
  }

  const formatTime = (h, m) => {
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
  }

  const scrollToItem = (ref, index) => {
    if (ref.current) {
      const itemHeight = 36
      ref.current.scrollTop = index * itemHeight
    }
  }

  useEffect(() => {
    if (isOpen && hoursRef.current) {
      scrollToItem(hoursRef, hours)
    }
  }, [isOpen])

  useEffect(() => {
    if (isOpen && minutesRef.current) {
      const minuteIndex = MINUTES.indexOf(minutes)
      if (minuteIndex !== -1) {
        scrollToItem(minutesRef, minuteIndex)
      }
    }
  }, [isOpen, minutes])

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
      >
        <Clock className="w-4 h-4 text-gray-400" />
        <span className="font-medium">{formatTime(hours, minutes)}</span>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-200 p-3 z-50 animate-dropdownIn min-w-[200px]">
          <div className="flex gap-3">
            <div className="flex-1">
              <div className="text-xs font-medium text-gray-500 mb-1.5 text-center">Hour</div>
              <div
                ref={hoursRef}
                className="h-36 overflow-y-auto scrollbar-thin rounded-lg bg-gray-50"
              >
                {HOURS.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => handleHoursChange(h)}
                    className={`
                      w-full h-9 flex items-center justify-center text-sm transition-colors
                      ${hours === h ? 'bg-blue-600 text-white font-semibold' : 'text-gray-700 hover:bg-gray-100'}
                    `}
                  >
                    {h.toString().padStart(2, '0')}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col items-center justify-center text-gray-400 font-medium text-lg">
              :
            </div>

            <div className="flex-1">
              <div className="text-xs font-medium text-gray-500 mb-1.5 text-center">Minute</div>
              <div
                ref={minutesRef}
                className="h-36 overflow-y-auto scrollbar-thin rounded-lg bg-gray-50"
              >
                {MINUTES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleMinutesChange(m)}
                    className={`
                      w-full h-9 flex items-center justify-center text-sm transition-colors
                      ${minutes === m ? 'bg-blue-600 text-white font-semibold' : 'text-gray-700 hover:bg-gray-100'}
                    `}
                  >
                    {m.toString().padStart(2, '0')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-gray-100">
            <div className="flex gap-1.5">
              {QUICK_TIMES.map((quick) => (
                <button
                  key={quick.label}
                  type="button"
                  onClick={() => handleQuickTime(quick)}
                  className="flex-1 px-2 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200 hover:text-gray-800 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
                >
                  {quick.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
