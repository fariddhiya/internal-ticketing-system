import { useState, useRef, useEffect } from 'react'
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { notificationAPI } from '../services/api'
import NotificationDropdown from '../components/notifications/NotificationDropdown'
import { useNotificationsPolling } from '../hooks/useNotificationsPolling'
import {
  LayoutDashboard,
  Ticket,
  PlusCircle,
  Users,
  Tag,
  Building,
  LogOut,
  Menu,
  X,
  ChevronDown,
  User,
  Shield,
} from 'lucide-react'

const NAV_ITEMS = [
  { label: 'Dashboard', icon: LayoutDashboard, to: '/', roles: ['admin', 'manager', 'support', 'technician', 'employee'] },
  { label: 'Tickets', icon: Ticket, to: '/tickets', roles: ['admin', 'manager', 'support', 'technician', 'employee'] },
  { label: 'Create Ticket', icon: PlusCircle, to: '/tickets/create', roles: ['admin', 'manager', 'support', 'employee'] },
  { label: 'Users', icon: Users, to: '/users', roles: ['admin', 'manager', 'support'] },
  { label: 'Categories', icon: Tag, to: '/categories', roles: ['admin'] },
  { label: 'Departments', icon: Building, to: '/departments', roles: ['admin'] },
]

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/tickets': 'Tickets',
  '/tickets/create': 'Create Ticket',
  '/users': 'Users',
  '/users/create': 'Create User',
  '/categories': 'Categories',
  '/departments': 'Departments',
  '/profile': 'My Profile',
}

export default function MainLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [userDropdownOpen, setUserDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)

  const {
    notifications,
    unreadCount,
    isLoading: notifLoading,
    markAsRead,
    markAllAsRead,
  } = useNotificationsPolling({
    pollInterval: 15000,
    soundEnabled: true,
  })

  const userRole = user?.role?.slug || 'employee'

  const filteredNav = NAV_ITEMS.filter((item) => item.roles.includes(userRole))

  const pageTitle = PAGE_TITLES[location.pathname] || 'Helpdesk'

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setUserDropdownOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const handleNotifClick = async (notif) => {
    if (!notif.read_at) {
      await markAsRead(notif.id)
    }
    if (notif.data?.ticket_id) {
      navigate(`/tickets/${notif.data.ticket_id}`)
    }
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-5 py-5 border-b border-blue-800">
        <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center shadow">
          <Ticket className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h1 className="text-white font-bold text-lg leading-tight">HELPDESK</h1>
          <p className="text-blue-300 text-xs">Ticketing System</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {filteredNav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-blue-200 hover:bg-blue-800 hover:text-white'
              }`
            }
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-3 pb-4 border-t border-blue-800 pt-4">
        <div className="flex items-center gap-3 px-3">
          <div className="w-9 h-9 rounded-full bg-blue-700 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-white text-sm font-medium truncate">{user?.name}</p>
            <p className="text-blue-300 text-xs truncate capitalize">{userRole}</p>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[260px] bg-gradient-to-b from-blue-900 to-blue-950 transform transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="absolute top-4 right-4 lg:hidden">
          <button
            onClick={() => setSidebarOpen(false)}
            className="text-blue-300 hover:text-white p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <SidebarContent />
      </aside>

      <div className="lg:ml-[260px] min-h-screen flex flex-col">
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 -ml-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
              >
                <Menu className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-semibold text-gray-800">{pageTitle}</h2>
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
              <NotificationDropdown
                notifications={notifications}
                unreadCount={unreadCount}
                onNotificationClick={handleNotifClick}
                onMarkAllAsRead={markAllAsRead}
                isLoading={notifLoading}
              />

              <div ref={dropdownRef} className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 px-2 sm:px-3 py-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold text-sm">
                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <span className="hidden sm:block text-sm font-medium text-gray-700 max-w-[120px] truncate">
                    {user?.name}
                  </span>
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-sm font-semibold text-gray-800">{user?.name}</p>
                      <p className="text-xs text-gray-500">{user?.email}</p>
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <Shield className="w-3 h-3 text-gray-400" />
                        <span className="text-xs text-gray-500 capitalize">{userRole}</span>
                      </div>
                    </div>
                    <div className="py-1">
                      <NavLink
                        to="/profile"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        <User className="w-4 h-4 text-gray-400" />
                        My Profile
                      </NavLink>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
