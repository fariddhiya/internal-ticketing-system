import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCreateTicket, useCategories } from '../../hooks/useApi'
import { PlusCircle, Loader2, Clock } from 'lucide-react'
import DatePicker from '../../components/ui/DatePicker'

const TYPES = [
  { value: 'INCIDENT', label: 'Incident', desc: 'Report a problem or issue' },
  { value: 'REQUEST', label: 'Request', desc: 'Request something new' },
]

const PRIORITIES = [
  { value: 'LOW', label: 'Low', desc: 'Minimal impact', color: 'border-gray-300 hover:border-gray-400' },
  { value: 'MEDIUM', label: 'Medium', desc: 'Moderate impact', color: 'border-blue-300 hover:border-blue-400' },
  { value: 'HIGH', label: 'High', desc: 'Significant impact', color: 'border-orange-300 hover:border-orange-400' },
  { value: 'CRITICAL', label: 'Critical', desc: 'Immediate attention required', color: 'border-red-300 hover:border-red-400' },
]

function getDefaultDeadline(priority) {
  const now = new Date()
  const hours = {
    LOW: 72,
    MEDIUM: 48,
    HIGH: 8,
    CRITICAL: 2,
  }[priority] || 48

  const response = new Date(now.getTime() + (hours / 2) * 60 * 60 * 1000)
  const resolution = new Date(now.getTime() + hours * 60 * 60 * 1000)

  const pad = (n) => n.toString().padStart(2, '0')
  const toLocalDateTime = (d) =>
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`

  return {
    response_due_at: toLocalDateTime(response),
    resolution_due_at: toLocalDateTime(resolution),
  }
}

export default function TicketCreate() {
  const navigate = useNavigate()
  const createTicket = useCreateTicket()
  const { data: categoriesData } = useCategories()
  const categories = categoriesData?.data || []

  const defaultDeadline = getDefaultDeadline('MEDIUM')

  const [form, setForm] = useState({
    type: 'INCIDENT',
    title: '',
    description: '',
    category_id: '',
    priority: 'MEDIUM',
    response_due_at: '',
    resolution_due_at: '',
  })

  const [useCustomDeadline, setUseCustomDeadline] = useState(false)
  const [errors, setErrors] = useState({})

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }))
    }
  }

  const handlePriorityChange = (e) => {
    const value = e.target.value
    setForm((prev) => {
      const newForm = { ...prev, priority: value }
      if (!useCustomDeadline) {
        const deadlines = getDefaultDeadline(value)
        newForm.response_due_at = deadlines.response_due_at
        newForm.resolution_due_at = deadlines.resolution_due_at
      }
      return newForm
    })
    if (errors.priority) {
      setErrors((prev) => ({ ...prev, priority: null }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})

    const payload = {
      title: form.title,
      description: form.description,
      type: form.type,
      category_id: form.category_id ? parseInt(form.category_id) : undefined,
      priority: form.priority,
    }

    if (useCustomDeadline) {
      if (form.response_due_at) {
        payload.response_due_at = new Date(form.response_due_at).toISOString()
      }
      if (form.resolution_due_at) {
        payload.resolution_due_at = new Date(form.resolution_due_at).toISOString()
      }
    }

    createTicket.mutate(payload, {
      onSuccess: (response) => {
        const ticket = response?.data?.data
        navigate(ticket ? `/tickets/${ticket.id}` : '/tickets')
      },
      onError: (error) => {
        const validationErrors = error?.response?.data?.errors
        if (validationErrors) {
          setErrors(validationErrors)
        }
      },
    })
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <PlusCircle className="w-6 h-6 text-blue-600" />
          Create Ticket
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Submit a new support request or report an incident
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
          {/* Type Selection */}
          <div>
            <label className="label">Type *</label>
            <div className="grid grid-cols-2 gap-3">
              {TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, type: type.value }))}
                  className={`p-4 border-2 rounded-xl text-left transition-all ${
                    form.type === type.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <p className="font-semibold text-gray-800">{type.label}</p>
                  <p className="text-xs text-gray-500 mt-1">{type.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="label">Title *</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              className="input-field"
              placeholder="Brief summary of the issue or request"
              required
            />
            {errors.title && (
              <p className="text-red-500 text-xs mt-1">{errors.title[0]}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="label">Description *</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={6}
              className="input-field resize-none"
              placeholder="Provide detailed information about the issue or request..."
              required
            />
            {errors.description && (
              <p className="text-red-500 text-xs mt-1">{errors.description[0]}</p>
            )}
          </div>

          {/* Category & Priority */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="label">Category *</label>
              <select
                name="category_id"
                value={form.category_id}
                onChange={handleChange}
                className="input-field"
                required
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
              {errors.category_id && (
                <p className="text-red-500 text-xs mt-1">{errors.category_id[0]}</p>
              )}
            </div>

            <div>
              <label className="label">Priority *</label>
              <div className="space-y-2">
                {PRIORITIES.map((p) => (
                  <label
                    key={p.value}
                    className={`flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition-all ${
                      form.priority === p.value
                        ? `${p.color} bg-gray-50`
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="priority"
                      value={p.value}
                      checked={form.priority === p.value}
                      onChange={handlePriorityChange}
                      className="w-4 h-4 text-blue-600"
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-800">{p.label}</p>
                      <p className="text-xs text-gray-500">{p.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
              {errors.priority && (
                <p className="text-red-500 text-xs mt-1">{errors.priority[0]}</p>
              )}
            </div>
          </div>

          {/* Deadline Settings */}
          <div className="border-t border-gray-100 pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-500" />
                <label className="text-sm font-medium text-gray-700">Deadline (SLA)</label>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={useCustomDeadline}
                  onChange={(e) => {
                    setUseCustomDeadline(e.target.checked)
                    if (!e.target.checked) {
                      const deadlines = getDefaultDeadline(form.priority)
                      setForm((prev) => ({
                        ...prev,
                        response_due_at: deadlines.response_due_at,
                        resolution_due_at: deadlines.resolution_due_at,
                      }))
                    }
                  }}
                  className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                />
                <span className="text-gray-600">Set custom deadline</span>
              </label>
            </div>

            {useCustomDeadline ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <DatePicker
                    label="Response Deadline"
                    value={form.response_due_at}
                    onChange={(date) => setForm((prev) => ({ ...prev, response_due_at: date ? date.toISOString() : '' }))}
                    minDate={new Date()}
                    placeholder="Select response deadline"
                    error={errors.response_due_at?.[0]}
                  />
                </div>
                <div>
                  <DatePicker
                    label="Resolution Deadline"
                    value={form.resolution_due_at}
                    onChange={(date) => setForm((prev) => ({ ...prev, resolution_due_at: date ? date.toISOString() : '' }))}
                    minDate={form.response_due_at ? new Date(form.response_due_at) : new Date()}
                    placeholder="Select resolution deadline"
                    error={errors.resolution_due_at?.[0]}
                  />
                </div>
              </div>
            ) : (
              <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600">
                <div className="flex items-center justify-between">
                  <span>Response deadline:</span>
                  <span className="font-medium">
                    {form.response_due_at ? new Date(form.response_due_at).toLocaleString() : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span>Resolution deadline:</span>
                  <span className="font-medium">
                    {form.resolution_due_at ? new Date(form.resolution_due_at).toLocaleString() : '—'}
                  </span>
                </div>
                <p className="text-xs text-gray-400 mt-3">
                  Based on {form.priority.toLowerCase()} priority SLA. Enable "Set custom deadline" to override.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 mt-6">
          <button
            type="button"
            onClick={() => navigate('/tickets')}
            className="btn-secondary px-4 py-2.5 text-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={createTicket.isPending}
            className="btn-primary inline-flex items-center gap-2 px-6 py-2.5 text-sm"
          >
            {createTicket.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlusCircle className="w-4 h-4" />}
            {createTicket.isPending ? 'Creating...' : 'Create Ticket'}
          </button>
        </div>
      </form>
    </div>
  )
}
