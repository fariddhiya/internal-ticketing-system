import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useCreateUser, useUpdateUser, useUser, useRoles, useDepartments } from '../../hooks/useApi'
import { UserPlus, Loader2, ArrowLeft } from 'lucide-react'

export default function UserForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const { data: userData } = useUser(id)
  const createUser = useCreateUser()
  const updateUser = useUpdateUser()
  const { data: rolesData } = useRoles()
  const { data: departmentsData } = useDepartments()

  const roles = rolesData?.data || []
  const departments = departmentsData?.data || []

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    role_id: '',
    department_id: '',
    is_active: true,
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (isEdit && userData?.data) {
      const u = userData.data
      setForm({
        name: u.name || '',
        email: u.email || '',
        password: '',
        password_confirmation: '',
        role_id: u.role?.id || '',
        department_id: u.department?.id || '',
        is_active: u.is_active ?? true,
      })
    }
  }, [isEdit, userData])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setErrors({})

    const payload = { ...form }
    if (isEdit && !payload.password) {
      delete payload.password
      delete payload.password_confirmation
    }
    payload.role_id = payload.role_id ? parseInt(payload.role_id) : undefined
    payload.department_id = payload.department_id ? parseInt(payload.department_id) : undefined

    if (isEdit) {
      updateUser.mutate({ id, data: payload }, {
        onSuccess: () => navigate('/users'),
        onError: (err) => { if (err?.response?.data?.errors) setErrors(err.response.data.errors) },
      })
    } else {
      createUser.mutate(payload, {
        onSuccess: () => navigate('/users'),
        onError: (err) => { if (err?.response?.data?.errors) setErrors(err.response.data.errors) },
      })
    }
  }

  const isPending = createUser.isPending || updateUser.isPending

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <button onClick={() => navigate('/users')} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-3">
          <ArrowLeft className="w-4 h-4" /> Back to Users
        </button>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <UserPlus className="w-6 h-6 text-blue-600" />
          {isEdit ? 'Edit User' : 'Create User'}
        </h1>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
          <div>
            <label className="label">Full Name *</label>
            <input type="text" name="name" value={form.name} onChange={handleChange} className="input-field" required />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name[0]}</p>}
          </div>

          <div>
            <label className="label">Email *</label>
            <input type="email" name="email" value={form.email} onChange={handleChange} className="input-field" required />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email[0]}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="label">{isEdit ? 'New Password' : 'Password *'}</label>
              <input type="password" name="password" value={form.password} onChange={handleChange} className="input-field" {...(!isEdit && { required: true })} />
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password[0]}</p>}
            </div>
            <div>
              <label className="label">{isEdit ? 'Confirm New Password' : 'Confirm Password *'}</label>
              <input type="password" name="password_confirmation" value={form.password_confirmation} onChange={handleChange} className="input-field" {...(!isEdit && { required: true })} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="label">Role *</label>
              <select name="role_id" value={form.role_id} onChange={handleChange} className="input-field" required>
                <option value="">Select role</option>
                {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
              {errors.role_id && <p className="text-red-500 text-xs mt-1">{errors.role_id[0]}</p>}
            </div>
            <div>
              <label className="label">Department</label>
              <select name="department_id" value={form.department_id} onChange={handleChange} className="input-field">
                <option value="">Select department</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              {errors.department_id && <p className="text-red-500 text-xs mt-1">{errors.department_id[0]}</p>}
            </div>
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" name="is_active" checked={form.is_active} onChange={handleChange} className="w-4 h-4 text-blue-600 rounded" />
            <span className="text-sm text-gray-700">Active</span>
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 mt-6">
          <button type="button" onClick={() => navigate('/users')} className="btn-secondary px-4 py-2.5 text-sm">Cancel</button>
          <button type="submit" disabled={isPending} className="btn-primary inline-flex items-center gap-2 px-6 py-2.5 text-sm">
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
            {isPending ? 'Saving...' : isEdit ? 'Update User' : 'Create User'}
          </button>
        </div>
      </form>
    </div>
  )
}
