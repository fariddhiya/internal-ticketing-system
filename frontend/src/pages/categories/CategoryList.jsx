import { useState } from 'react'
import { useCategories, useCreateCategory, useUpdateCategory, useDeleteCategory } from '../../hooks/useApi'
import { formatDate } from '../../utils/helpers'
import Pagination from '../../components/ui/Pagination'
import {
  Tag,
  Plus,
  Loader2,
  Pencil,
  Trash2,
  X,
  Check,
} from 'lucide-react'

export default function CategoryList() {
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)

  const { data, isLoading, error } = useCategories({ per_page: perPage, page })
  const createCategory = useCreateCategory()
  const updateCategory = useUpdateCategory()
  const deleteCategory = useDeleteCategory()

  const categories = data?.data || []
  const meta = data?.meta || {}

  const handlePageChange = (newPage) => setPage(newPage)
  const handlePageSizeChange = (size) => { setPerPage(size); setPage(1) }

  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({ name: '', slug: '', description: '' })
  const [errors, setErrors] = useState({})

  const generateSlug = (name) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
  }

  const resetForm = () => {
    setForm({ name: '', slug: '', description: '' })
    setEditId(null)
    setShowForm(false)
    setErrors({})
  }

  const handleEdit = (cat) => {
    setForm({ name: cat.name, slug: cat.slug || '', description: cat.description || '' })
    setEditId(cat.id)
    setShowForm(true)
  }

  const handleNameChange = (e) => {
    const name = e.target.value
    setForm((prev) => ({
      ...prev,
      name,
      slug: editId ? prev.slug : generateSlug(name),
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setErrors({})

    if (editId) {
      updateCategory.mutate({ id: editId, data: form }, {
        onSuccess: resetForm,
        onError: (err) => { if (err?.response?.data?.errors) setErrors(err.response.data.errors) },
      })
    } else {
      createCategory.mutate(form, {
        onSuccess: resetForm,
        onError: (err) => { if (err?.response?.data?.errors) setErrors(err.response.data.errors) },
      })
    }
  }

  const handleDelete = (id, name) => {
    if (window.confirm(`Delete category "${name}"?`)) {
      deleteCategory.mutate(id)
    }
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Tag className="w-6 h-6 text-blue-600" />
            Categories
          </h1>
          <p className="text-gray-500 text-sm mt-1">Manage ticket categories</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true) }}
          className="btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">{editId ? 'Edit Category' : 'New Category'}</h3>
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
                onChange={handleNameChange}
                className="input-field"
                placeholder="Category name"
                required
              />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name[0]}</p>}
            </div>
            <div>
              <label className="label">Slug</label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                className="input-field"
                placeholder="auto-generated-from-name"
              />
              {errors.slug && <p className="text-red-500 text-xs mt-1">{errors.slug[0]}</p>}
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
              <button type="submit" disabled={createCategory.isPending || updateCategory.isPending} className="btn-primary text-sm px-4 py-2 inline-flex items-center gap-2">
                {(createCategory.isPending || updateCategory.isPending) && <Loader2 className="w-4 h-4 animate-spin" />}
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
          <div className="p-12 text-center"><p className="text-red-500 text-sm">Failed to load categories.</p></div>
        ) : categories.length === 0 ? (
          <div className="p-12 text-center">
            <Tag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No categories yet</p>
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
                {categories.map((cat) => (
                  <tr key={cat.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                    <td className="py-3 px-4 font-medium text-gray-800">{cat.name}</td>
                    <td className="py-3 px-4 text-gray-500 hidden md:table-cell">{cat.description || '—'}</td>
                    <td className="py-3 px-4 text-gray-500 text-xs hidden sm:table-cell">{formatDate(cat.created_at)}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => handleEdit(cat)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"><Pencil className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(cat.id, cat.name)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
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
