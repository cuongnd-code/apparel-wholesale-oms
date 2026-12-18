import { FormEvent, useEffect, useState } from 'react'
import { Badge, EmptyRow, Field, FormButtons, RowActions, inputCls } from '../../components/ui'
import { errorMessage } from '../../lib/apiClient'
import { categoryApi } from './api'
import type { CategoryItem } from './types'

export function CategoriesTab() {
  const [items, setItems] = useState<CategoryItem[]>([])
  const [error, setError] = useState('')
  const [editing, setEditing] = useState<CategoryItem | null>(null)
  const [name, setName] = useState('')
  const [active, setActive] = useState(true)

  useEffect(() => {
    load()
  }, [])

  async function load() {
    try {
      setItems(await categoryApi.list())
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  function reset() {
    setEditing(null)
    setName('')
    setActive(true)
  }

  function startEdit(c: CategoryItem) {
    setEditing(c)
    setName(c.name)
    setActive(c.active)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    try {
      const body = { name, active }
      if (editing) await categoryApi.update(editing.id, body)
      else await categoryApi.create(body)
      reset()
      load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  async function remove(c: CategoryItem) {
    if (!confirm(`Xóa loại "${c.name}"?`)) return
    setError('')
    try {
      await categoryApi.remove(c.id)
      load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form onSubmit={submit} className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 h-fit">
        <h2 className="font-semibold text-slate-900">{editing ? 'Sửa loại sản phẩm' : 'Thêm loại sản phẩm'}</h2>
        <Field label="Tên loại (VD: Áo thun, Quần jean, Váy...)">
          <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} className={inputCls} />
        </Field>
        <label className="flex items-center gap-2 min-h-11 text-sm text-slate-700">
          <input type="checkbox" className="w-5 h-5" checked={active} onChange={(e) => setActive(e.target.checked)} />
          Đang sử dụng
        </label>
        {error && (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        )}
        <FormButtons editing={!!editing} onCancel={reset} />
      </form>

      <div className="hidden md:block lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500 text-left">
            <tr>
              <th className="px-4 py-3">Loại sản phẩm</th>
              <th className="px-4 py-3">Số mẫu</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 w-24"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((c) => (
              <tr key={c.id} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3 text-slate-600">{c.usedByModels} mẫu</td>
                <td className="px-4 py-3">
                  <Badge on={c.active} />
                </td>
                <td className="px-4 py-3">
                  <RowActions onEdit={() => startEdit(c)} onDelete={() => remove(c)} />
                </td>
              </tr>
            ))}
            {items.length === 0 && <EmptyRow cols={4} />}
          </tbody>
        </table>
      </div>

      <div className="md:hidden space-y-3">
        {items.map((c) => (
          <div key={c.id} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate">{c.name}</div>
              <div className="text-xs text-slate-500">{c.usedByModels} mẫu</div>
            </div>
            <Badge on={c.active} />
            <RowActions onEdit={() => startEdit(c)} onDelete={() => remove(c)} />
          </div>
        ))}
        {items.length === 0 && <p className="text-center text-slate-400 py-8">Chưa có dữ liệu</p>}
      </div>
    </div>
  )
}
