import { useState } from 'react'
import { useDepartments, useCreateDepartment, useUpdateDepartment, useDeleteDepartment } from '../../hooks/useApi'
import { formatDate } from '../../utils/helpers'
import Pagination from '../../components/ui/Pagination'
import {
  Building,
  Plus,
  Loader2,
  Pencil,
  Trash2,
  X,
} from 'lucide-react'

export default function DepartmentList() {
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)

  const { data, isLoading, error } = useDepartments({ per_page: perPage, page })
  const createDepartment = useCreateDepartment()
  const updateDepartment = useUpdateDepartment()
  const deleteDepartment = useDeleteDepartment()

  const departments = data?.data || []
  const meta = data?.meta || {}

  const handlePageChange = (newPage) => setPage(newPage)
  const handlePageSizeChange = (size) => { setPerPage(size); setPage(1) }

  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({ name: '', description: '' })
  const [errors, setErrors] = useState({})

  const resetForm = () => {
    setForm({ name: '', description: '' })
    setEditId(null)
    setShowForm(false)
    setErrors({})
  }

  const handleEdit = (dept) => {
    setForm({ name: dept.name, description: dept.description || '' })
    setEditId(dept.id)
    setShowForm(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setErrors({})

    if (editId) {
      updateDepartment.mutate({ id: editId, data: form }, {
        onSuccess: resetForm,
        onError: (err) => { if (err?.response?.data?.errors) setErrors(err.response.data.errors) },
      })
    } else {
      createDepartment.mutate(form, {
        onSuccess: resetForm,
        onError: (err) => { if (err?.response?.data?.errors) setErrors(err.response.data.errors) },
      })
    }
  }

  const handleDelete = (id, name) => {
    if (window.confirm(`Delete department "${name}"?`)) {
      deleteDepartment.mutate(id)
    }
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Building className="w-6 h-6 text-blue-600" />
            Departments
          </h1>
          <p className="text-gray-500 text-sm mt-1">Manage organizational departments</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true) }}
          className="btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm"
        >
          <Plus className="w-4 h-4" />
          Add Department
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">{editId ? 'Edit Department' : 'New Department'}</h3>
            <button onClick={resetForm} className="text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="input-field"
                placeholder="Department name"
                required
              />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name[0]}</p>}
            </div>
            <div>
              <label className="label">Description</label>
              <input
                type="text"
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                className="input-field"
                placeholder="Optional description"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={resetForm} className="btn-secondary text-sm px-4 py-2">Cancel</button>
              <button type="submit" disabled={createDepartment.isPending || updateDepartment.isPending} className="btn-primary text-sm px-4 py-2 inline-flex items-center gap-2">
                {(createDepartment.isPending || updateDepartment.isPending) && <Loader2 className="w-4 h-4 animate-spin" />}
                {editId ? 'Update' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
          </div>
        ) : error ? (
          <div className="p-12 text-center"><p className="text-red-500 text-sm">Failed to load departments.</p></div>
        ) : departments.length === 0 ? (
          <div className="p-12 text-center">
            <Building className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No departments yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  <th className="text-left py-3 px-4 font-semibold text-gray-600">Name</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600 hidden md:table-cell">Description</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-600 hidden sm:table-cell">Created</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((dept) => (
                  <tr key={dept.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                    <td className="py-3 px-4 font-medium text-gray-800">{dept.name}</td>
                    <td className="py-3 px-4 text-gray-500 hidden md:table-cell">{dept.description || '—'}</td>
                    <td className="py-3 px-4 text-gray-500 text-xs hidden sm:table-cell">{formatDate(dept.created_at)}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => handleEdit(dept)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"><Pencil className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(dept.id, dept.name)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {meta.total > 0 && (
          <Pagination
            currentPage={page}
            pageSize={perPage}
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
