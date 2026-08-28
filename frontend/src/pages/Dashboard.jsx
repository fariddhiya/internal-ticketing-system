import { useAuth } from '../contexts/AuthContext'
import { useDashboard } from '../hooks/useApi'
import {
  LayoutDashboard,
  Ticket,
  AlertCircle,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  TrendingUp,
  Users,
  Timer,
  ShieldCheck,
  CalendarDays,
  BarChart3,
  ArrowUpRight,
  CircleDot,
  Inbox,
  Flame,
  FolderOpen,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const STATUS_CONFIG = {
  open: { label: 'Open', color: 'bg-blue-500', light: 'bg-blue-100 text-blue-700' },
  in_progress: { label: 'In Progress', color: 'bg-yellow-500', light: 'bg-yellow-100 text-yellow-700' },
  pending: { label: 'Pending', color: 'bg-orange-500', light: 'bg-orange-100 text-orange-700' },
  resolved: { label: 'Resolved', color: 'bg-green-500', light: 'bg-green-100 text-green-700' },
  closed: { label: 'Closed', color: 'bg-gray-500', light: 'bg-gray-100 text-gray-700' },
}

const PRIORITY_CONFIG = {
  low: { label: 'Low', color: 'bg-slate-400', light: 'bg-slate-100 text-slate-700' },
  medium: { label: 'Medium', color: 'bg-blue-500', light: 'bg-blue-100 text-blue-700' },
  high: { label: 'High', color: 'bg-orange-500', light: 'bg-orange-100 text-orange-700' },
  critical: { label: 'Critical', color: 'bg-red-500', light: 'bg-red-100 text-red-700' },
}

const PRIORITY_ORDER = ['low', 'medium', 'high', 'critical']
const STATUS_ORDER = ['open', 'in_progress', 'pending', 'resolved', 'closed']

function StatCard({ icon: Icon, label, value, color = 'blue', trend, link }) {
  const colorMap = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    yellow: 'from-yellow-500 to-yellow-600',
    orange: 'from-orange-500 to-orange-600',
    red: 'from-red-500 to-red-600',
    purple: 'from-purple-500 to-purple-600',
    slate: 'from-slate-500 to-slate-600',
    indigo: 'from-indigo-500 to-indigo-600',
  }

  const CardContent = (
    <div className="relative bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow group overflow-hidden">
      <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${colorMap[color]} opacity-5 rounded-bl-[60px] -mr-6 -mt-6`} />
      <div className="flex items-start justify-between">
        <div className={`p-2.5 rounded-lg bg-gradient-to-br ${colorMap[color]} shadow-sm`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        {link && (
          <ArrowUpRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors" />
        )}
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-gray-900">{value ?? '—'}</p>
        <p className="text-sm text-gray-500 mt-1">{label}</p>
      </div>
      {trend !== undefined && (
        <div className="mt-2 flex items-center gap-1">
          <TrendingUp className={`w-3 h-3 ${trend >= 0 ? 'text-green-500' : 'text-red-500 rotate-180'}`} />
          <span className={`text-xs font-medium ${trend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {Math.abs(trend)}%
          </span>
        </div>
      )}
    </div>
  )

  if (link) {
    return <Link to={link} className="block">{CardContent}</Link>
  }
  return CardContent
}

function BarChart({ data, maxVal }) {
  const max = maxVal || Math.max(...data.map((d) => d.value), 1)
  return (
    <div className="space-y-2.5">
      {data.map((item) => (
        <div key={item.label} className="flex items-center gap-3">
          <span className="text-xs font-medium text-gray-600 w-24 truncate" title={item.label}>
            {item.label}
          </span>
          <div className="flex-1 h-6 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${item.color || 'bg-blue-500'} transition-all duration-700 ease-out`}
              style={{ width: `${max > 0 ? (item.value / max) * 100 : 0}%` }}
            />
          </div>
          <span className="text-sm font-semibold text-gray-700 w-10 text-right">{item.value}</span>
        </div>
      ))}
    </div>
  )
}

function CategoryChart({ data }) {
  const sortedData = [...data].sort((a, b) => b.value - a.value)
  const max = Math.max(...sortedData.map((d) => d.value), 1)
  const maxValue = sortedData[0]?.value || 1

  return (
    <div className="space-y-1">
      {sortedData.map((item) => {
        const isHighest = item.value === maxValue && item.value > 0
        const percentage = max > 0 ? (item.value / max) * 100 : 0

        return (
          <div key={item.label} className="group">
            <div className="flex items-center gap-4 py-2">
              <span
                className="text-sm text-gray-600 w-40 flex-shrink-0 truncate capitalize"
                title={item.label}
              >
                {item.label}
              </span>
              <div className="flex-1 relative">
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ease-out ${isHighest ? 'bg-indigo-600' : 'bg-indigo-400'}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
              <span className={`text-sm font-semibold w-8 text-right flex-shrink-0 ${isHighest ? 'text-indigo-700' : 'text-gray-600'}`}>
                {item.value}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function DepartmentChart({ data }) {
  const sortedData = [...data].sort((a, b) => b.value - a.value)
  const max = Math.max(...sortedData.map((d) => d.value), 1)
  const maxValue = sortedData[0]?.value || 1

  return (
    <div className="space-y-1">
      {sortedData.map((item) => {
        const isHighest = item.value === maxValue && item.value > 0
        const percentage = max > 0 ? (item.value / max) * 100 : 0

        return (
          <div key={item.label} className="group">
            <div className="flex items-center gap-4 py-2">
              <span
                className="text-sm text-gray-600 w-40 flex-shrink-0 truncate capitalize"
                title={item.label}
              >
                {item.label}
              </span>
              <div className="flex-1 relative">
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ease-out ${isHighest ? 'bg-teal-600' : 'bg-teal-400'}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
              <span className={`text-sm font-semibold w-8 text-right flex-shrink-0 ${isHighest ? 'text-teal-700' : 'text-gray-600'}`}>
                {item.value}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function RecentTicketsTable({ tickets }) {
  if (!tickets || tickets.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400">
        <Inbox className="w-10 h-10 mx-auto mb-2 opacity-40" />
        <p className="text-sm">No recent tickets</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100">
            <th className="text-left py-3 px-4 font-semibold text-gray-600">Ticket</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-600 hidden sm:table-cell">Subject</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-600">Status</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-600 hidden md:table-cell">Priority</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-600 hidden lg:table-cell">Created</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => {
            const status = STATUS_CONFIG[ticket.status?.toLowerCase()] || STATUS_CONFIG.open
            const priority = PRIORITY_CONFIG[ticket.priority?.toLowerCase()] || PRIORITY_CONFIG.medium
            return (
              <tr key={ticket.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                <td className="py-3 px-4">
                  <Link
                    to={`/tickets/${ticket.id}`}
                    className="font-mono text-blue-600 hover:text-blue-800 font-medium"
                  >
                    #{ticket.id}
                  </Link>
                </td>
                <td className="py-3 px-4 hidden sm:table-cell">
                  <span className="text-gray-700 line-clamp-1 max-w-[280px] block">{ticket.subject}</span>
                </td>
                <td className="py-3 px-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${status.light}`}>
                    {status.label}
                  </span>
                </td>
                <td className="py-3 px-4 hidden md:table-cell">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${priority.light}`}>
                    {ticket.priority?.toLowerCase() === 'critical' && <Flame className="w-3 h-3" />}
                    {priority.label}
                  </span>
                </td>
                <td className="py-3 px-4 text-gray-500 text-xs whitespace-nowrap hidden lg:table-cell">
                  {ticket.created_at ? new Date(ticket.created_at).toLocaleDateString() : '—'}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function EmployeeDashboard({ data }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={CircleDot} label="My Open Tickets" value={data.my_open} color="blue" link="/tickets?status=open" />
        <StatCard icon={Clock} label="My Pending" value={data.my_pending} color="orange" link="/tickets?status=pending" />
        <StatCard icon={CheckCircle} label="My Resolved" value={data.my_resolved} color="green" link="/tickets?status=resolved" />
        <StatCard icon={XCircle} label="My Closed" value={data.my_closed} color="slate" link="/tickets?status=closed" />
      </div>

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800 flex items-center gap-2">
            <Ticket className="w-4 h-4 text-gray-400" />
            Recent Tickets
          </h3>
          <Link to="/tickets" className="text-sm text-blue-600 hover:text-blue-800 font-medium">
            View all
          </Link>
        </div>
        <RecentTicketsTable tickets={data.recent_tickets} />
      </div>
    </div>
  )
}

function SupportDashboard({ data }) {
  const statusData = STATUS_ORDER.map((key) => ({
    label: STATUS_CONFIG[key].label,
    value: data.status_breakdown?.[key] ?? 0,
    color: STATUS_CONFIG[key].color,
  }))

  const priorityData = PRIORITY_ORDER.map((key) => ({
    label: PRIORITY_CONFIG[key].label,
    value: data.priority_breakdown?.[key] ?? 0,
    color: PRIORITY_CONFIG[key].color,
  }))

  const categoryData = Object.entries(data.category_breakdown ?? {}).map(([label, value]) => ({
    label,
    value,
    color: 'bg-indigo-500',
  }))

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <StatCard icon={Ticket} label="Total Tickets" value={data.total_tickets} color="blue" />
        <StatCard icon={CircleDot} label="Open" value={data.open_tickets} color="blue" />
        <StatCard icon={Clock} label="In Progress" value={data.in_progress_tickets} color="yellow" />
        <StatCard icon={AlertCircle} label="Pending" value={data.pending_tickets} color="orange" />
        <StatCard icon={CheckCircle} label="Resolved" value={data.resolved_tickets} color="green" />
        <StatCard icon={Flame} label="Critical" value={data.critical_tickets} color="red" />
        <StatCard icon={AlertTriangle} label="Overdue" value={data.overdue_tickets} color="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-gray-400" />
            Tickets by Status
          </h3>
          <BarChart data={statusData} />
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-gray-400" />
            Tickets by Priority
          </h3>
          <BarChart data={priorityData} />
        </div>
      </div>

      {categoryData.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
          <div className="px-6 py-5 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-50 rounded-lg">
                <FolderOpen className="w-4 h-4 text-indigo-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Tickets by Category</h3>
                <p className="text-xs text-gray-500 mt-0.5">Distribution of active tickets</p>
              </div>
            </div>
          </div>
          <div className="px-6 py-5">
            <CategoryChart data={categoryData} />
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800 flex items-center gap-2">
            <Ticket className="w-4 h-4 text-gray-400" />
            Recent Tickets
          </h3>
          <Link to="/tickets" className="text-sm text-blue-600 hover:text-blue-800 font-medium">
            View all
          </Link>
        </div>
        <RecentTicketsTable tickets={data.recent_tickets} />
      </div>
    </div>
  )
}

function ManagerDashboard({ data }) {
  const statusData = STATUS_ORDER.map((key) => ({
    label: STATUS_CONFIG[key].label,
    value: data.status_breakdown?.[key] ?? 0,
    color: STATUS_CONFIG[key].color,
  }))

  const priorityData = PRIORITY_ORDER.map((key) => ({
    label: PRIORITY_CONFIG[key].label,
    value: data.priority_breakdown?.[key] ?? 0,
    color: PRIORITY_CONFIG[key].color,
  }))

  const categoryData = Object.entries(data.category_breakdown ?? {}).map(([label, value]) => ({
    label,
    value,
    color: 'bg-indigo-500',
  }))

  const departmentData = Object.entries(data.department_breakdown ?? {}).map(([label, value]) => ({
    label,
    value,
    color: 'bg-teal-500',
  }))

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <StatCard icon={Ticket} label="Total Tickets" value={data.total_tickets} color="blue" />
        <StatCard icon={CircleDot} label="Open" value={data.open_tickets} color="blue" />
        <StatCard icon={Clock} label="In Progress" value={data.in_progress_tickets} color="yellow" />
        <StatCard icon={AlertCircle} label="Pending" value={data.pending_tickets} color="orange" />
        <StatCard icon={CheckCircle} label="Resolved" value={data.resolved_tickets} color="green" />
        <StatCard icon={Flame} label="Critical" value={data.critical_tickets} color="red" />
        <StatCard icon={AlertTriangle} label="Overdue" value={data.overdue_tickets} color="red" />
        <StatCard icon={Timer} label="Avg Resolution" value={data.avg_resolution_time ?? '—'} color="purple" />
        <StatCard icon={ShieldCheck} label="SLA Compliance" value={data.sla_compliance != null ? `${data.sla_compliance}%` : '—'} color="green" />
        <StatCard icon={CalendarDays} label="Monthly Trend" value={data.monthly_trend ?? '—'} color="indigo" />
      </div>

      {/* <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-gray-400" />
            Tickets by Status
          </h3>
          <BarChart data={statusData} />
        </div> */}

        {/* <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-gray-400" />
            Tickets by Priority
          </h3>
          <BarChart data={priorityData} />
        </div>
      </div> */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {categoryData.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
            <div className="px-6 py-5 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 rounded-lg">
                  <FolderOpen className="w-4 h-4 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Tickets by Category</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Distribution of active tickets</p>
                </div>
              </div>
            </div>
            <div className="px-6 py-5">
              <CategoryChart data={categoryData} />
            </div>
          </div>
        )}

        {departmentData.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
            <div className="px-6 py-5 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-teal-50 rounded-lg">
                  <Users className="w-4 h-4 text-teal-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Tickets by Department</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Distribution by department</p>
                </div>
              </div>
            </div>
            <div className="px-6 py-5">
              <DepartmentChart data={departmentData} />
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800 flex items-center gap-2">
            <Ticket className="w-4 h-4 text-gray-400" />
            Recent Tickets
          </h3>
          <Link to="/tickets" className="text-sm text-blue-600 hover:text-blue-800 font-medium">
            View all
          </Link>
        </div>
        <RecentTicketsTable tickets={data.recent_tickets} />
      </div>
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 bg-gray-200 rounded-lg" />
            </div>
            <div className="mt-4">
              <div className="h-8 w-20 bg-gray-200 rounded" />
              <div className="h-4 w-28 bg-gray-100 rounded mt-2" />
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="h-5 w-40 bg-gray-200 rounded mb-4" />
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, j) => (
                <div key={j} className="flex items-center gap-3">
                  <div className="h-4 w-20 bg-gray-100 rounded" />
                  <div className="flex-1 h-6 bg-gray-100 rounded-full" />
                  <div className="h-4 w-8 bg-gray-200 rounded" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="h-5 w-36 bg-gray-200 rounded mb-4" />
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <div className="h-4 w-16 bg-gray-200 rounded" />
              <div className="h-4 w-48 bg-gray-100 rounded flex-1" />
              <div className="h-5 w-20 bg-gray-100 rounded-full" />
              <div className="h-4 w-20 bg-gray-100 rounded hidden md:block" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const userRole = user?.role?.slug || 'employee'
  const { data, isLoading, error } = useDashboard()

  if (isLoading) {
    return (
      <div>
        <div className="mb-6">
          <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
          <div className="h-4 w-72 bg-gray-100 rounded mt-2 animate-pulse" />
        </div>
        <LoadingSkeleton />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
          <AlertCircle className="w-8 h-8 text-red-500" />
        </div>
        <h3 className="text-lg font-semibold text-gray-800 mb-1">Failed to load dashboard</h3>
        <p className="text-gray-500 text-sm max-w-md">
          {error?.response?.data?.message || 'An error occurred while fetching dashboard data. Please try again.'}
        </p>
      </div>
    )
  }

  const dashData = data?.data ?? data ?? {}

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <LayoutDashboard className="w-6 h-6 text-blue-600" />
          Dashboard
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Welcome back, {user?.name}. Here's what's happening with your tickets.
        </p>
      </div>

      {userRole === 'user' ? (
        <EmployeeDashboard data={dashData} />
      ) : userRole === 'manager' ? (
        <ManagerDashboard data={dashData} />
      ) : (
        <SupportDashboard data={dashData} />
      )}
    </div>
  )
}
