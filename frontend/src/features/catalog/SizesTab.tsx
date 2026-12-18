import { FormEvent, useEffect, useState } from 'react'
import { Badge, EmptyRow, Field, FormButtons, RowActions, inputCls } from '../../components/ui'
import { errorMessage } from '../../lib/apiClient'
import { sizeApi } from './api'
import type { SizeItem } from './types'

export function SizesTab() {
  const [items, setItems] = useState<SizeItem[]>([])
  const [error, setError] = useState('')
  const [editing, setEditing] = useState<SizeItem | null>(null)
  const [name, setName] = useState('')
  const [sortOrder, setSortOrder] = useState(0)
  const [active, setActive] = useState(true)

  useEffect(() => {
    load()
  }, [])

  async function load() {
    try {
      setItems(await sizeApi.list())
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  function reset() {
    setEditing(null)
    setName('')
    setSortOrder(0)
    setActive(true)
  }

  function startEdit(s: SizeItem) {
    setEditing(s)
    setName(s.name)
    setSortOrder(s.sortOrder)
    setActive(s.active)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    try {
      const body = { name, sortOrder, active }
      if (editing) await sizeApi.update(editing.id, body)
      else await sizeApi.create(body)
      reset()
      load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  async function remove(s: SizeItem) {
    if (!confirm(`Xóa size "${s.name}"?`)) return
    setError('')
    try {
      await sizeApi.remove(s.id)
      load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form onSubmit={submit} className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 h-fit">
        <h2 className="font-semibold text-slate-900">{editing ? 'Sửa size' : 'Thêm size mới'}</h2>
        <Field label="Tên size (S, M, L, XL...)">
          <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={30} className={inputCls} />
        </Field>
        <Field label="Thứ tự hiển thị (nhỏ hiện trước)">
          <input type="number" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} className={inputCls} />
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
              <th className="px-4 py-3">Size</th>
              <th className="px-4 py-3">Thứ tự</th>
              <th className="px-4 py-3">Dùng ở</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 w-24"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((s) => (
              <tr key={s.id} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium">{s.name}</td>
                <td className="px-4 py-3 text-slate-600">{s.sortOrder}</td>
                <td className="px-4 py-3 text-slate-600">{s.usedByModels} mẫu</td>
                <td className="px-4 py-3">
                  <Badge on={s.active} />
                </td>
                <td className="px-4 py-3">
                  <RowActions onEdit={() => startEdit(s)} onDelete={() => remove(s)} />
                </td>
              </tr>
            ))}
            {items.length === 0 && <EmptyRow cols={5} />}
          </tbody>
        </table>
      </div>

      <div className="md:hidden space-y-3">
        {items.map((s) => (
          <div key={s.id} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center font-bold shrink-0">{s.name}</div>
            <div className="flex-1 min-w-0 text-xs text-slate-500">
              Thứ tự {s.sortOrder} · Dùng ở {s.usedByModels} mẫu
            </div>
            <Badge on={s.active} />
            <RowActions onEdit={() => startEdit(s)} onDelete={() => remove(s)} />
          </div>
        ))}
        {items.length === 0 && <p className="text-center text-slate-400 py-8">Chưa có dữ liệu</p>}
      </div>
    </div>
  )
}
