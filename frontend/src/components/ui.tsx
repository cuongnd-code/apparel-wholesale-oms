import type { ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react'

export const inputCls =
  'w-full min-h-11 rounded-lg border border-slate-300 px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-sky-brand'

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      {children}
    </div>
  )
}

export function FormButtons({ editing, onCancel }: { editing: boolean; onCancel: () => void }) {
  return (
    <div className="flex gap-2">
      <button
        type="submit"
        className="flex items-center gap-1 min-h-11 bg-sky-brand text-white text-sm font-medium px-5 rounded-lg cursor-pointer hover:opacity-90"
      >
        <Plus className="w-4 h-4" /> {editing ? 'Lưu' : 'Thêm'}
      </button>
      {editing && (
        <button
          type="button"
          onClick={onCancel}
          className="text-sm min-h-11 px-5 rounded-lg border border-slate-300 cursor-pointer"
        >
          Hủy
        </button>
      )}
    </div>
  )
}

export function Badge({ on }: { on: boolean }) {
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-xs font-medium ${
        on ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
      }`}
    >
      {on ? 'Đang dùng' : 'Đã ẩn'}
    </span>
  )
}

export function RowActions({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="flex gap-2 text-slate-500">
      <button
        onClick={onEdit}
        aria-label="Sửa"
        className="w-11 h-11 flex items-center justify-center hover:text-sky-brand cursor-pointer"
      >
        <Pencil className="w-4 h-4" />
      </button>
      <button
        onClick={onDelete}
        aria-label="Xóa"
        className="w-11 h-11 flex items-center justify-center hover:text-red-600 cursor-pointer"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  )
}

export function EmptyRow({ cols }: { cols: number }) {
  return (
    <tr>
      <td colSpan={cols} className="px-4 py-8 text-center text-slate-400">
        Chưa có dữ liệu
      </td>
    </tr>
  )
}

export function Pagination({
  page,
  totalPages,
  totalElements,
  onChange,
}: {
  page: number
  totalPages: number
  totalElements: number
  onChange: (nextPage: number) => void
}) {
  if (totalElements === 0) return null
  const safeTotal = Math.max(totalPages, 1)

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2 text-sm text-slate-600">
      <div className="tabular-nums">
        Trang <span className="font-semibold text-slate-900">{page + 1}</span> / {safeTotal} · Tổng{' '}
        <span className="font-semibold text-slate-900">{totalElements}</span> mục
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 0}
          onClick={() => onChange(page - 1)}
          className="inline-flex items-center gap-1 min-h-11 px-3.5 rounded-lg border border-slate-300 bg-white font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-4 h-4" /> Trước
        </button>
        <button
          type="button"
          disabled={page + 1 >= safeTotal}
          onClick={() => onChange(page + 1)}
          className="inline-flex items-center gap-1 min-h-11 px-3.5 rounded-lg border border-slate-300 bg-white font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          Sau <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
