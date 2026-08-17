export default function CalendarFooter({
  onClear,
  onToday,
  onApply,
  hasSelection,
}) {
  return (
    <div className="flex items-center justify-between px-3 py-3 border-t border-gray-100 bg-gray-50/50 rounded-b-xl">
      <button
        type="button"
        onClick={onClear}
        className="px-3 py-1.5 text-sm font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
      >
        Clear
      </button>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToday}
          className="px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
        >
          Today
        </button>
        <button
          type="button"
          onClick={onApply}
          disabled={!hasSelection}
          className={`
            px-4 py-1.5 text-sm font-semibold rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1
            ${hasSelection
              ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }
          `}
        >
          Apply
        </button>
      </div>
    </div>
  )
}
