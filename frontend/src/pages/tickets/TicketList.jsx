import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useTickets, useDeleteTicket } from '../../hooks/useApi'
import { useAuth } from '../../contexts/AuthContext'
import { statusColors, priorityColors, typeColors, formatDate, slaStatus, slaStatusColors } from '../../utils/helpers'
import Pagination from '../../components/ui/Pagination'
import {
  Search,
  Plus,
  Filter,
  Ticket,
  Flame,
  X,
  Loader2,
  Trash2,
} from 'lucide-react'

const STATUSES = ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'PENDING', 'RESOLVED', 'CLOSED']
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
const TYPES = ['INCIDENT', 'REQUEST']

export default function TicketList() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [showFilters, setShowFilters] = useState(false)

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    status: searchParams.get('status') || '',
    priority: searchParams.get('priority') || '',
    type: searchParams.get('type') || '',
    page: parseInt(searchParams.get('page')) || 1,
    per_page: parseInt(searchParams.get('per_page')) || 15,
  })

  const queryParams = {
    search: filters.search || undefined,
    status: filters.status || undefined,
    priority: filters.priority || undefined,
    type: filters.type || undefined,
    per_page: filters.per_page,
    page: filters.page,
  }

  const { data, isLoading, error } = useTickets(queryParams)
  const deleteTicket = useDeleteTicket()

  const tickets = data?.data?.data || data?.data || []
  const meta = data?.data?.meta || data?.data || {}

  const handleFilterChange = (key, value) => {
    setFilters((prev) => {
      const updated = { ...prev, [key]: value }
      if (key !== 'page') {
        updated.page = 1
      }
      return updated
    })
  }

  const handlePageChange = (page) => {
    setFilters((prev) => ({ ...prev, page }))
  }

  const handlePageSizeChange = (size) => {
    setFilters((prev) => ({ ...prev, per_page: size, page: 1 }))
  }

  const clearFilters = () => {
    setFilters({ search: '', status: '', priority: '', type: '', page: 1, per_page: 15 })
  }

  const hasActiveFilters = filters.status || filters.priority || filters.type

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this ticket?')) {
      deleteTicket.mutate(id)
    }
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Ticket className="w-6 h-6 text-blue-600" />
            Tickets
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Manage and track all support tickets
          </p>
        </div>
        <Link
          to="/tickets/create"
          className="btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm"
        >
          <Plus className="w-4 h-4" />
          Create Ticket
        </Link>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl border border-gray-200 mb-6">
        <div className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search tickets..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="input-field pl-10"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 border rounded-lg text-sm font-medium transition-colors ${
                showFilters || hasActiveFilters
                  ? 'border-blue-300 bg-blue-50 text-blue-700'
                  : 'border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Filter className="w-4 h-4" />
              Filters
              {hasActiveFilters && (
                <span className="w-5 h-5 bg-blue-600 text-white rounded-full text-xs flex items-center justify-center">
                  {[filters.status, filters.priority, filters.type].filter(Boolean).length}
                </span>
              )}
            </button>
          </div>

          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="label">Status</label>
                <select
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  className="input-field"
                >
                  <option value="">All Status</option>
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s.replace('_', ' ')}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Priority</label>
                <select
                  value={filters.priority}
                  onChange={(e) => handleFilterChange('priority', e.target.value)}
                  className="input-field"
                >
                  <option value="">All Priority</option>
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Type</label>
                <select
                  value={filters.type}
                  onChange={(e) => handleFilterChange('type', e.target.value)}
                  className="input-field"
                >
                  <option value="">All Types</option>
                  {TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>

        {hasActiveFilters && (
          <div className="px-4 pb-4 flex items-center gap-2 flex-wrap">
            <span className="text-xs text-gray-500">Active filters:</span>
            {filters.status && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">
                {filters.status}
                <button onClick={() => handleFilterChange('status', '')} className="hover:text-blue-900">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {filters.priority && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">
                {filters.priority}
                <button onClick={() => handleFilterChange('priority', '')} className="hover:text-blue-900">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {filters.type && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">
                {filters.type}
                <button onClick={() => handleFilterChange('type', '')} className="hover:text-blue-900">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            <button onClick={clearFilters} className="text-xs text-gray-500 hover:text-gray-700 underline">
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Ticket Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
            <p className="text-gray-500 text-sm mt-3">Loading tickets...</p>
          </div>
        ) : error ? (
          <div className="p-12 text-center">
            <p className="text-red-500 text-sm">Failed to load tickets. Please try again.</p>
          </div>
        ) : tickets.length === 0 ? (
          <div className="p-12 text-center">
            <Ticket className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No tickets found</p>
            <p className="text-gray-400 text-sm mt-1">
              {hasActiveFilters ? 'Try adjusting your filters' : 'Create a new ticket to get started'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  <th className="text-left py-3 px-4 font-semibold text-gray-600">Ticket #</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600">Title</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600 hidden md:table-cell">Type</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600 hidden sm:table-cell">Priority</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600 hidden lg:table-cell">Requester</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600 hidden lg:table-cell">Assigned</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600 hidden xl:table-cell">SLA</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600 hidden xl:table-cell">Created</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket) => {
                  const sla = slaStatus(ticket.resolution_due_at, ticket.status)
                  return (
                    <tr key={ticket.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                      <td className="py-3 px-4">
                        <Link
                          to={`/tickets/${ticket.id}`}
                          className="font-mono text-blue-600 hover:text-blue-800 font-medium"
                        >
                          {ticket.ticket_number || `#${ticket.id}`}
                        </Link>
                      </td>
                      <td className="py-3 px-4">
                        <Link
                          to={`/tickets/${ticket.id}`}
                          className="text-gray-800 hover:text-blue-600 line-clamp-1 max-w-[240px] block font-medium"
                        >
                          {ticket.title}
                        </Link>
                      </td>
                      <td className="py-3 px-4 hidden md:table-cell">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${typeColors[ticket.type] || 'bg-gray-100 text-gray-800'}`}>
                          {ticket.type}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[ticket.status] || 'bg-gray-100 text-gray-800'}`}>
                          {ticket.status?.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4 hidden sm:table-cell">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${priorityColors[ticket.priority] || 'bg-gray-100 text-gray-800'}`}>
                          {ticket.priority === 'CRITICAL' && <Flame className="w-3 h-3" />}
                          {ticket.priority}
                        </span>
                      </td>
                      <td className="py-3 px-4 hidden lg:table-cell text-gray-600">
                        {ticket.requester?.name || '—'}
                      </td>
                      <td className="py-3 px-4 hidden lg:table-cell text-gray-600">
                        {ticket.assignee?.name || <span className="text-gray-400 italic">Unassigned</span>}
                      </td>
                      <td className="py-3 px-4 hidden xl:table-cell">
                        <span className={`text-xs font-medium ${slaStatusColors[sla]}`}>
                          {sla === 'breached' ? 'Breached' : sla === 'warning' ? 'Warning' : sla === 'completed' ? 'Done' : 'On Track'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-500 text-xs whitespace-nowrap hidden xl:table-cell">
                        {formatDate(ticket.created_at)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            to={`/tickets/${ticket.id}`}
                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="View"
                          >
                            <Ticket className="w-4 h-4" />
                          </Link>
                          {(user?.role?.slug === 'admin' || user?.role?.slug === 'support') && (
                            <button
                              onClick={() => handleDelete(ticket.id)}
                              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {meta.total > 0 && (
          <Pagination
            currentPage={filters.page}
            pageSize={filters.per_page}
            totalItems={meta.total}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            siblingCount={1}
          />
        )}
      </div>
    </div>
  )
}
