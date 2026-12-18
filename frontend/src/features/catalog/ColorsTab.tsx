import { FormEvent, useEffect, useState } from 'react'
import { Badge, EmptyRow, Field, FormButtons, RowActions, inputCls } from '../../components/ui'
import { errorMessage } from '../../lib/apiClient'
import { colorApi } from './api'
import type { ColorItem } from './types'

export function ColorsTab() {
  const [items, setItems] = useState<ColorItem[]>([])
  const [error, setError] = useState('')
  const [editing, setEditing] = useState<ColorItem | null>(null)
  const [name, setName] = useState('')
  const [hex, setHex] = useState('#000000')
  const [active, setActive] = useState(true)

  useEffect(() => {
    load()
  }, [])

  async function load() {
    try {
      setItems(await colorApi.list())
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  function reset() {
    setEditing(null)
    setName('')
    setHex('#000000')
    setActive(true)
  }

  function startEdit(c: ColorItem) {
    setEditing(c)
    setName(c.name)
    setHex(c.hexCode ?? '#000000')
    setActive(c.active)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    try {
      const body = { name, hexCode: hex, active }
      if (editing) await colorApi.update(editing.id, body)
      else await colorApi.create(body)
      reset()
      load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  async function remove(c: ColorItem) {
    if (!confirm(`Xóa màu "${c.name}"?`)) return
    setError('')
    try {
      await colorApi.remove(c.id)
      load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form onSubmit={submit} className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 h-fit">
        <h2 className="font-semibold text-slate-900">{editing ? 'Sửa màu' : 'Thêm màu mới'}</h2>
        <Field label="Tên màu">
          <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={50} className={inputCls} />
        </Field>
        <Field label="Mã màu">
          <div className="flex gap-2 items-center">
            <input type="color" value={hex} onChange={(e) => setHex(e.target.value)} className="h-10 w-14 cursor-pointer" />
            <span className="font-mono text-sm text-slate-600">{hex}</span>
          </div>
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
              <th className="px-4 py-3">Màu</th>
              <th className="px-4 py-3">Dùng ở</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 w-24"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((c) => (
              <tr key={c.id} className="border-t border-slate-100">
                <td className="px-4 py-3 flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full border border-slate-300" style={{ background: c.hexCode ?? '#fff' }} />
                  {c.name}
                </td>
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
            <span className="w-8 h-8 rounded-full border border-slate-300 shrink-0" style={{ background: c.hexCode ?? '#fff' }} />
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate">{c.name}</div>
              <div className="text-xs text-slate-500">Dùng ở {c.usedByModels} mẫu</div>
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
