import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import TicketList from './pages/tickets/TicketList'
import TicketCreate from './pages/tickets/TicketCreate'
import TicketDetail from './pages/tickets/TicketDetail'
import UserList from './pages/users/UserList'
import UserForm from './pages/users/UserForm'
import CategoryList from './pages/categories/CategoryList'
import DepartmentList from './pages/departments/DepartmentList'
import MainLayout from './layouts/MainLayout'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>
  if (!user) return <Navigate to="/login" />
  return children
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="tickets" element={<TicketList />} />
        <Route path="tickets/create" element={<TicketCreate />} />
        <Route path="tickets/:id" element={<TicketDetail />} />
        <Route path="users" element={<UserList />} />
        <Route path="users/create" element={<UserForm />} />
        <Route path="users/:id/edit" element={<UserForm />} />
        <Route path="categories" element={<CategoryList />} />
        <Route path="departments" element={<DepartmentList />} />
        <Route path="profile" element={<Profile />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

export default App
