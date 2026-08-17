import { useMemo } from 'react'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, ChevronDown } from 'lucide-react'

const PAGE_SIZES = [5, 15, 40, 100]

function PageButton({ page, currentPage, onPageChange }) {
  const isActive = page === currentPage

  return (
    <button
      onClick={() => onPageChange(page)}
      className={`min-w-[36px] h-9 px-3 rounded-lg text-sm font-medium transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 ${
        isActive
          ? 'bg-blue-600 text-white shadow-sm'
          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'
      }`}
    >
      {page}
    </button>
  )
}

function Ellipsis() {
  return (
    <span className="min-w-[36px] h-9 flex items-center justify-center text-gray-400">
      ...
    </span>
  )
}

function NavigationButton({ onClick, disabled, children, ariaLabel }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className="min-w-[36px] h-9 px-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-800 transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
    >
      {children}
    </button>
  )
}

function PageSizeSelector({ pageSize, onPageSizeChange }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-gray-500 whitespace-nowrap">Rows per page:</span>
      <div className="relative">
        <select
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
          className="appearance-none bg-white border border-gray-200 rounded-lg px-3 py-1.5 pr-8 text-sm font-medium text-gray-700 cursor-pointer hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
        >
          {PAGE_SIZES.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
      </div>
    </div>
  )
}

function ResultSummary({ currentPage, pageSize, totalItems }) {
  const start = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const end = Math.min(currentPage * pageSize, totalItems)

  return (
    <p className="text-sm text-gray-500 whitespace-nowrap">
      Showing{' '}
      <span className="font-medium text-gray-700">
        {start}-{end}
      </span>{' '}
      of{' '}
      <span className="font-medium text-gray-700">
        {totalItems}
      </span>{' '}
      {totalItems === 1 ? 'ticket' : 'tickets'}
    </p>
  )
}

export default function Pagination({
  currentPage = 1,
  pageSize = 15,
  totalItems = 0,
  onPageChange,
  onPageSizeChange,
  siblingCount = 1,
}) {
  const totalPages = Math.ceil(totalItems / pageSize)

  const paginationRange = useMemo(() => {
    const totalPageNumbers = siblingCount + 5

    if (totalPages <= totalPageNumbers) {
      return Array.from({ length: totalPages }, (_, i) => i + 1)
    }

    const leftSiblingIndex = Math.max(currentPage - siblingCount, 1)
    const rightSiblingIndex = Math.min(currentPage + siblingCount, totalPages)

    const shouldShowLeftEllipsis = leftSiblingIndex > 2
    const shouldShowRightEllipsis = rightSiblingIndex < totalPages - 1

    if (!shouldShowLeftEllipsis && shouldShowRightEllipsis) {
      const leftItemCount = 3 + 2 * siblingCount
      const leftRange = Array.from({ length: leftItemCount }, (_, i) => i + 1)
      return [...leftRange, 'ellipsis', totalPages]
    }

    if (shouldShowLeftEllipsis && !shouldShowRightEllipsis) {
      const rightItemCount = 3 + 2 * siblingCount
      const rightRange = Array.from(
        { length: rightItemCount },
        (_, i) => totalPages - rightItemCount + i + 1
      )
      return [1, 'ellipsis', ...rightRange]
    }

    if (shouldShowLeftEllipsis && shouldShowRightEllipsis) {
      const middleRange = Array.from(
        { length: rightSiblingIndex - leftSiblingIndex + 1 },
        (_, i) => leftSiblingIndex + i
      )
      return [1, 'ellipsis', ...middleRange, 'ellipsis', totalPages]
    }

    return []
  }, [currentPage, totalPages, siblingCount])

  if (totalPages <= 1 && totalItems === 0) {
    return null
  }

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-3 border-t border-gray-100 bg-white">
      <div className="flex items-center order-2 sm:order-1">
        <PageSizeSelector pageSize={pageSize} onPageSizeChange={onPageSizeChange} />
      </div>

      <nav
        className="flex items-center gap-1 order-1 sm:order-2"
        role="navigation"
        aria-label="Pagination"
      >
        <NavigationButton
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          ariaLabel="First page"
        >
          <ChevronsLeft className="w-4 h-4" />
        </NavigationButton>

        <NavigationButton
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          ariaLabel="Previous page"
        >
          <ChevronLeft className="w-4 h-4" />
        </NavigationButton>

        {paginationRange.map((pageNumber, index) => {
          if (pageNumber === 'ellipsis') {
            return <Ellipsis key={`ellipsis-${index}`} />
          }
          return (
            <PageButton
              key={pageNumber}
              page={pageNumber}
              currentPage={currentPage}
              onPageChange={onPageChange}
            />
          )
        })}

        <NavigationButton
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          ariaLabel="Next page"
        >
          <ChevronRight className="w-4 h-4" />
        </NavigationButton>

        <NavigationButton
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
          ariaLabel="Last page"
        >
          <ChevronsRight className="w-4 h-4" />
        </NavigationButton>
      </nav>

      <div className="order-3 hidden sm:block">
        <ResultSummary
          currentPage={currentPage}
          pageSize={pageSize}
          totalItems={totalItems}
        />
      </div>

      <div className="order-3 sm:hidden w-full">
        <ResultSummary
          currentPage={currentPage}
          pageSize={pageSize}
          totalItems={totalItems}
        />
      </div>
    </div>
  )
}

Pagination.displayName = 'Pagination'

Pagination.propTypes = {
  currentPage: function (props, propName, componentName) {
    const value = props[propName]
    if (value !== undefined && (typeof value !== 'number' || value < 1)) {
      return new Error(
        `Invalid prop \`${propName}\` supplied to \`${componentName}\`. Expected a number >= 1.`
      )
    }
    return null
  },
  pageSize: function (props, propName, componentName) {
    const value = props[propName]
    if (value !== undefined && !PAGE_SIZES.includes(value)) {
      return new Error(
        `Invalid prop \`${propName}\` supplied to \`${componentName}\`. Expected one of [${PAGE_SIZES.join(', ')}].`
      )
    }
    return null
  },
  totalItems: function (props, propName, componentName) {
    const value = props[propName]
    if (value !== undefined && (typeof value !== 'number' || value < 0)) {
      return new Error(
        `Invalid prop \`${propName}\` supplied to \`${componentName}\`. Expected a non-negative number.`
      )
    }
    return null
  },
  onPageChange: function (props, propName, componentName) {
    if (typeof props[propName] !== 'function') {
      return new Error(
        `Invalid prop \`${propName}\` supplied to \`${componentName}\`. Expected a function.`
      )
    }
    return null
  },
  onPageSizeChange: function (props, propName, componentName) {
    if (typeof props[onPageSizeChange] !== 'function') {
      return new Error(
        `Invalid prop \`${propName}\` supplied to \`${componentName}\`. Expected a function.`
      )
    }
    return null
  },
  siblingCount: function (props, propName, componentName) {
    const value = props[propName]
    if (value !== undefined && (typeof value !== 'number' || value < 0)) {
      return new Error(
        `Invalid prop \`${propName}\` supplied to \`${componentName}\`. Expected a non-negative number.`
      )
    }
    return null
  },
}
