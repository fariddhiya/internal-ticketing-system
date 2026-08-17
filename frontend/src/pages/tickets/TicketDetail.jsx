import { useState, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  useTicket,
  useUpdateTicketStatus,
  useAssignTicket,
  useUpdatePriority,
  useUpdateDeadline,
  useComments,
  useAddComment,
  useUploadAttachment,
  useTicketHistory,
  useWorkLogs,
  useAddWorkLog,
  useUsers,
  useCategories,
} from '../../hooks/useApi'
import { useAuth } from '../../contexts/AuthContext'
import {
  statusColors,
  priorityColors,
  typeColors,
  formatDate,
  timeAgo,
  isOverdue,
  slaStatus,
  slaStatusColors,
  formatFileSize,
} from '../../utils/helpers'
import {
  ArrowLeft,
  Clock,
  User,
  Tag,
  Building,
  Flame,
  Send,
  Paperclip,
  Upload,
  FileText,
  Download,
  Trash2,
  Loader2,
  History,
  MessageSquare,
  Briefcase,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  AlertCircle,
  Calendar,
  Edit3,
  Save,
  X,
} from 'lucide-react'

const STATUSES = ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'PENDING', 'RESOLVED', 'CLOSED']
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']

function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${statusColors[status] || 'bg-gray-100 text-gray-800'}`}>
      {status?.replace('_', ' ')}
    </span>
  )
}

function PriorityBadge({ priority }) {
  return (
    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${priorityColors[priority] || 'bg-gray-100 text-gray-800'}`}>
      {priority === 'CRITICAL' && <Flame className="w-3 h-3" />}
      {priority}
    </span>
  )
}

function SLACountdown({ dueAt, status }) {
  const sla = slaStatus(dueAt, status)
  if (sla === 'completed') return null

  const due = new Date(dueAt)
  const now = new Date()
  const diff = due - now
  const hours = Math.floor(Math.abs(diff) / (1000 * 60 * 60))
  const minutes = Math.floor((Math.abs(diff) % (1000 * 60 * 60)) / (1000 * 60))

  return (
    <div className={`flex items-center gap-2 text-sm ${slaStatusColors[sla]}`}>
      <Clock className="w-4 h-4" />
      <span className="font-medium">
        {sla === 'breached'
          ? `Overdue by ${hours}h ${minutes}m`
          : `${hours}h ${minutes}m remaining`}
      </span>
      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
        sla === 'breached' ? 'bg-red-100 text-red-700' :
        sla === 'warning' ? 'bg-orange-100 text-orange-700' :
        'bg-green-100 text-green-700'
      }`}>
        {sla === 'breached' ? 'BREACHED' : sla === 'warning' ? 'WARNING' : 'ON TRACK'}
      </span>
    </div>
  )
}

function CommentSection({ ticketId, user }) {
  const { data: commentsData, isLoading } = useComments(ticketId)
  const addComment = useAddComment()
  const [message, setMessage] = useState('')
  const [isInternal, setIsInternal] = useState(false)
  const messagesEndRef = useRef(null)

  const comments = commentsData?.data || []

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!message.trim()) return

    addComment.mutate(
      { ticketId, data: { message, is_internal: isInternal } },
      { onSuccess: () => { setMessage(''); setIsInternal(false) } }
    )
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200">
      <div className="px-5 py-4 border-b border-gray-100">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-gray-400" />
          Conversation
          {comments.length > 0 && (
            <span className="text-xs text-gray-400 font-normal">({comments.length})</span>
          )}
        </h3>
      </div>

      <div className="max-h-[500px] overflow-y-auto p-5 space-y-4">
        {isLoading ? (
          <div className="text-center py-4"><Loader2 className="w-6 h-6 text-blue-600 animate-spin mx-auto" /></div>
        ) : comments.length === 0 ? (
          <p className="text-center text-gray-400 text-sm py-4">No comments yet</p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className={`flex gap-3 ${comment.is_internal ? 'bg-yellow-50 border border-yellow-200 rounded-lg p-3' : ''}`}>
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                {comment.user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold text-gray-800">{comment.user?.name}</span>
                  <span className="text-xs text-gray-400">{timeAgo(comment.created_at)}</span>
                  {comment.is_internal && (
                    <span className="text-xs bg-yellow-200 text-yellow-800 px-1.5 py-0.5 rounded font-medium">Internal</span>
                  )}
                </div>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{comment.message}</p>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="p-4 border-t border-gray-100">
        <div className="flex items-center gap-2 mb-2">
          <input
            type="checkbox"
            id="is_internal"
            checked={isInternal}
            onChange={(e) => setIsInternal(e.target.checked)}
            className="w-4 h-4 text-blue-600 rounded"
          />
          <label htmlFor="is_internal" className="text-xs text-gray-500">Internal note (only visible to staff)</label>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a comment..."
            className="input-field flex-1"
          />
          <button
            type="submit"
            disabled={!message.trim() || addComment.isPending}
            className="btn-primary px-4"
          >
            {addComment.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </div>
      </form>
    </div>
  )
}

function AttachmentSection({ ticket }) {
  const uploadAttachment = useUploadAttachment()
  const fileInputRef = useRef(null)

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const formData = new FormData()
    formData.append('file', file)
    uploadAttachment.mutate({ ticketId: ticket.id, formData })
    e.target.value = ''
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2">
          <Paperclip className="w-4 h-4 text-gray-400" />
          Attachments
        </h3>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="text-sm text-blue-600 hover:text-blue-800 font-medium inline-flex items-center gap-1"
        >
          <Upload className="w-4 h-4" />
          Upload
        </button>
        <input ref={fileInputRef} type="file" className="hidden" onChange={handleUpload} />
      </div>

      <div className="p-5">
        {!ticket.attachments || ticket.attachments.length === 0 ? (
          <p className="text-center text-gray-400 text-sm py-2">No attachments</p>
        ) : (
          <div className="space-y-2">
            {ticket.attachments.map((att) => (
              <div key={att.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <FileText className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{att.file_name}</p>
                  <p className="text-xs text-gray-400">{formatFileSize(att.file_size)} &middot; {att.mime_type}</p>
                </div>
                <a
                  href={att.download_url}
                  className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  download
                >
                  <Download className="w-4 h-4" />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function WorkLogSection({ ticketId }) {
  const { data: workLogsData, isLoading } = useWorkLogs(ticketId)
  const addWorkLog = useAddWorkLog()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ description: '', started_at: '', ended_at: '', duration_minutes: '' })

  const workLogs = workLogsData?.data || []

  const handleSubmit = (e) => {
    e.preventDefault()
    addWorkLog.mutate(
      { ticketId, data: { ...form, duration_minutes: form.duration_minutes ? parseInt(form.duration_minutes) : undefined } },
      { onSuccess: () => { setForm({ description: '', started_at: '', ended_at: '', duration_minutes: '' }); setShowForm(false) } }
    )
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2">
          <Briefcase className="w-4 h-4 text-gray-400" />
          Work Logs
        </h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="text-sm text-blue-600 hover:text-blue-800 font-medium"
        >
          {showForm ? 'Cancel' : '+ Add Log'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="p-5 border-b border-gray-100 bg-gray-50/50 space-y-3">
          <div>
            <label className="label">Description *</label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="input-field"
              placeholder="What was done"
              required
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Started At *</label>
              <input
                type="datetime-local"
                value={form.started_at}
                onChange={(e) => setForm((p) => ({ ...p, started_at: e.target.value }))}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="label">Ended At</label>
              <input
                type="datetime-local"
                value={form.ended_at}
                onChange={(e) => setForm((p) => ({ ...p, ended_at: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="label">Duration (min)</label>
              <input
                type="number"
                value={form.duration_minutes}
                onChange={(e) => setForm((p) => ({ ...p, duration_minutes: e.target.value }))}
                className="input-field"
                min="1"
              />
            </div>
          </div>
          <button type="submit" disabled={addWorkLog.isPending} className="btn-primary text-sm px-4 py-2">
            {addWorkLog.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
          </button>
        </form>
      )}

      <div className="p-5">
        {isLoading ? (
          <div className="text-center py-4"><Loader2 className="w-6 h-6 text-blue-600 animate-spin mx-auto" /></div>
        ) : workLogs.length === 0 ? (
          <p className="text-center text-gray-400 text-sm py-2">No work logs recorded</p>
        ) : (
          <div className="space-y-3">
            {workLogs.map((log) => (
              <div key={log.id} className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-800">{log.description}</p>
                <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
                  <span>By: {log.technician?.name}</span>
                  {log.duration_minutes && <span>{log.duration_minutes} min</span>}
                  <span>{formatDate(log.created_at)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function HistorySection({ ticketId }) {
  const { data: historyData, isLoading } = useTicketHistory(ticketId)
  const [expanded, setExpanded] = useState(false)

  const history = historyData?.data || []
  const displayed = expanded ? history : history.slice(0, 5)

  return (
    <div className="bg-white rounded-xl border border-gray-200">
      <div className="px-5 py-4 border-b border-gray-100">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2">
          <History className="w-4 h-4 text-gray-400" />
          History
        </h3>
      </div>

      <div className="p-5">
        {isLoading ? (
          <div className="text-center py-4"><Loader2 className="w-6 h-6 text-blue-600 animate-spin mx-auto" /></div>
        ) : history.length === 0 ? (
          <p className="text-center text-gray-400 text-sm py-2">No history</p>
        ) : (
          <>
            <div className="space-y-3">
              {displayed.map((h) => (
                <div key={h.id} className="flex gap-3">
                  <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">{h.user?.name}</span>{' '}
                      {h.action?.replace(/_/g, ' ')}
                      {h.old_value && h.new_value && (
                        <span className="text-gray-500"> from <code className="text-xs bg-gray-100 px-1">{h.old_value}</code> to <code className="text-xs bg-gray-100 px-1">{h.new_value}</code></span>
                      )}
                      {!h.old_value && h.new_value && (
                        <span className="text-gray-500">: {h.new_value}</span>
                      )}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">{timeAgo(h.created_at)}</p>
                  </div>
                </div>
              ))}
            </div>
            {history.length > 5 && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="mt-3 text-sm text-blue-600 hover:text-blue-800 font-medium inline-flex items-center gap-1"
              >
                {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                {expanded ? 'Show less' : `Show all (${history.length})`}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default function TicketDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const { data: ticketData, isLoading, error } = useTicket(id)
  const updateStatus = useUpdateTicketStatus()
  const assignTicket = useAssignTicket()
  const updatePriority = useUpdatePriority()
  const updateDeadline = useUpdateDeadline()

  const { data: usersData } = useUsers({ per_page: 100 })
  const { data: categoriesData } = useCategories()

  const users = usersData?.data?.data || usersData?.data || []
  const categories = categoriesData?.data || []

  const ticket = ticketData?.data
  const userRole = user?.role?.slug

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    )
  }

  if (error || !ticket) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <AlertCircle className="w-12 h-12 text-red-400 mb-3" />
        <h3 className="text-lg font-semibold text-gray-800">Ticket not found</h3>
        <p className="text-gray-500 text-sm mt-1">The ticket you're looking for doesn't exist.</p>
        <Link to="/tickets" className="btn-primary mt-4 text-sm px-4 py-2">Back to Tickets</Link>
      </div>
    )
  }

  const sla = slaStatus(ticket.resolution_due_at, ticket.status)
  const canChangeStatus = ['admin', 'support', 'technician'].includes(userRole)
  const canAssign = ['admin', 'support'].includes(userRole)
  const canChangePriority = ['admin', 'support'].includes(userRole)
  const canChangeDeadline = ['admin', 'support'].includes(userRole)

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <Link to="/tickets" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-3">
          <ArrowLeft className="w-4 h-4" />
          Back to Tickets
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-gray-900">
                {ticket.ticket_number || `#${ticket.id}`}
              </h1>
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${typeColors[ticket.type] || 'bg-gray-100 text-gray-800'}`}>
                {ticket.type}
              </span>
            </div>
            <h2 className="text-lg text-gray-700 mt-2">{ticket.title}</h2>
          </div>
          <SLACountdown dueAt={ticket.resolution_due_at} status={ticket.status} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="font-semibold text-gray-800 mb-3">Description</h3>
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{ticket.description}</p>
          </div>

          {/* Comments */}
          <CommentSection ticketId={ticket.id} user={user} />

          {/* Attachments */}
          <AttachmentSection ticket={ticket} />

          {/* Work Logs */}
          <WorkLogSection ticketId={ticket.id} />
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Details */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
            <h3 className="font-semibold text-gray-800">Details</h3>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Requester</span>
                <span className="text-gray-800 font-medium">{ticket.requester?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Department</span>
                <span className="text-gray-800 font-medium">{ticket.department?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Category</span>
                <span className="text-gray-800 font-medium">{ticket.category?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Assigned To</span>
                <span className="text-gray-800 font-medium">{ticket.assignee?.name || 'Unassigned'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Created</span>
                <span className="text-gray-800 font-medium">{formatDate(ticket.created_at)}</span>
              </div>
              {ticket.resolved_at && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Resolved</span>
                  <span className="text-gray-800 font-medium">{formatDate(ticket.resolved_at)}</span>
                </div>
              )}
              {ticket.closed_at && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Closed</span>
                  <span className="text-gray-800 font-medium">{formatDate(ticket.closed_at)}</span>
                </div>
              )}
              {ticket.resolution_due_at && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Due</span>
                  <span className={`font-medium ${isOverdue(ticket.resolution_due_at) && ticket.status !== 'RESOLVED' && ticket.status !== 'CLOSED' ? 'text-red-600' : 'text-gray-800'}`}>
                    {formatDate(ticket.resolution_due_at)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          {(canChangeStatus || canAssign || canChangePriority) && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-800 mb-4">Quick Actions</h3>

              {canChangeStatus && (
                <div className="mb-4">
                  <label className="label mb-2 block">Status</label>
                  <div className="flex flex-wrap gap-2">
                    {STATUSES.map((s) => (
                      <button
                        key={s}
                        onClick={() => updateStatus.mutate({ id: ticket.id, data: { status: s } })}
                        disabled={ticket.status === s || updateStatus.isPending}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                          ticket.status === s
                            ? 'bg-blue-100 border-blue-200 text-blue-700 cursor-default'
                            : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300'
                        } ${updateStatus.isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        {s.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                  {updateStatus.isError && (
                    <p className="text-red-500 text-xs mt-1">{updateStatus.error?.response?.data?.message}</p>
                  )}
                </div>
              )}

              {canAssign && (
                <div className="mb-4">
                  <label className="label mb-2 block">Assign To</label>
                  <div className="flex flex-wrap gap-2">
                    {users
                      .filter((u) => ['support', 'technician'].includes(u.role?.slug))
                      .map((u) => (
                        <button
                          key={u.id}
                          onClick={() => assignTicket.mutate({ id: ticket.id, data: { assigned_to: u.id } })}
                          disabled={ticket.assigned_to === u.id || assignTicket.isPending}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                            ticket.assigned_to === u.id
                              ? 'bg-blue-100 border-blue-200 text-blue-700 cursor-default'
                              : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300'
                          } ${assignTicket.isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          {u.name}
                        </button>
                      ))}
                  </div>
                </div>
              )}

              {canChangePriority && (
                <div>
                  <label className="label mb-2 block">Priority</label>
                  <div className="flex flex-wrap gap-2">
                    {PRIORITIES.map((p) => (
                      <button
                        key={p}
                        onClick={() => updatePriority.mutate({ id: ticket.id, data: { priority: p } })}
                        disabled={ticket.priority === p || updatePriority.isPending}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                          ticket.priority === p
                            ? 'bg-blue-100 border-blue-200 text-blue-700 cursor-default'
                            : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300'
                        } ${updatePriority.isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                  {updatePriority.isError && (
                    <p className="text-red-500 text-xs mt-1">{updatePriority.error?.response?.data?.message}</p>
                  )}
                </div>
              )}

              {canChangeDeadline && (
                <div>
                  <label className="label mb-2 block flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Response Deadline
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="datetime-local"
                      defaultValue={ticket.response_due_at ? new Date(ticket.response_due_at).toISOString().slice(0, 16) : ''}
                      className="input-field text-sm flex-1"
                      id={`response-deadline-${ticket.id}`}
                    />
                    <button
                      onClick={() => {
                        const input = document.getElementById(`response-deadline-${ticket.id}`)
                        if (input) {
                          const value = input.value
                          if (value) {
                            updateDeadline.mutate({
                              id: ticket.id,
                              data: { response_due_at: new Date(value).toISOString() }
                            })
                          }
                        }
                      }}
                      disabled={updateDeadline.isPending}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
                      title="Update"
                    >
                      <Save className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {canChangeDeadline && (
                <div className="mt-4">
                  <label className="label mb-2 block flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Resolution Deadline
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="datetime-local"
                      defaultValue={ticket.resolution_due_at ? new Date(ticket.resolution_due_at).toISOString().slice(0, 16) : ''}
                      className="input-field text-sm flex-1"
                      id={`resolution-deadline-${ticket.id}`}
                    />
                    <button
                      onClick={() => {
                        const input = document.getElementById(`resolution-deadline-${ticket.id}`)
                        if (input) {
                          const value = input.value
                          if (value) {
                            updateDeadline.mutate({
                              id: ticket.id,
                              data: { resolution_due_at: new Date(value).toISOString() }
                            })
                          }
                        }
                      }}
                      disabled={updateDeadline.isPending}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
                      title="Update"
                    >
                      <Save className="w-4 h-4" />
                    </button>
                  </div>
                  {updateDeadline.isError && (
                    <p className="text-red-500 text-xs mt-1">{updateDeadline.error?.response?.data?.message}</p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* History */}
          <HistorySection ticketId={ticket.id} />
        </div>
      </div>
    </div>
  )
}
