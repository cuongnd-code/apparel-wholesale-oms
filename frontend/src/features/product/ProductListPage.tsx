import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Search } from 'lucide-react'
import { Badge, EmptyRow, Pagination, RowActions, inputCls } from '../../components/ui'
import { errorMessage } from '../../lib/apiClient'
import { categoryApi } from '../catalog/api'
import type { CategoryItem } from '../catalog/types'
import { formatVnd, productApi } from './api'
import type { ProductSummary } from './types'

export function ProductListPage() {
  const navigate = useNavigate()
  const [items, setItems] = useState<ProductSummary[]>([])
  const [categories, setCategories] = useState<CategoryItem[]>([])
  const [keyword, setKeyword] = useState('')
  const [categoryId, setCategoryId] = useState<number | null>(null)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    categoryApi.list().then(setCategories).catch(() => {})
    load('', null, 0)
  }, [])

  async function load(q = keyword, catId = categoryId, targetPage = page) {
    setLoading(true)
    setError('')
    try {
      const res = await productApi.list(q, catId, targetPage, 10)
      setItems(res.items)
      setPage(res.page)
      setTotalPages(res.totalPages)
      setTotalElements(res.totalElements)
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(item: ProductSummary) {
    if (!confirm(`Xóa mẫu "${item.name}" (${item.code})? Toàn bộ biến thể sẽ bị xóa.`)) return
    setError('')
    try {
      await productApi.remove(item.id)
      load()
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mẫu quần áo &amp; Kho</h1>
          <p className="text-sm text-slate-500 mt-1">Quản lý mẫu sản phẩm, loại hàng và biến thể Màu × Size.</p>
        </div>
        <Link
          to="/admin/products/new"
          className="inline-flex items-center justify-center gap-2 min-h-11 px-5 rounded-lg bg-sky-brand text-white text-sm font-medium hover:opacity-90"
        >
          <Plus className="w-4 h-4" /> Thêm mẫu mới
        </Link>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          load(keyword, categoryId, 0)
        }}
        className="flex flex-col sm:flex-row gap-2 max-w-2xl"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Tìm theo mã, tên mẫu hoặc chất liệu..."
            className={`${inputCls} pl-9`}
          />
        </div>
        <select
          value={categoryId ?? ''}
          onChange={(e) => {
            const next = e.target.value ? Number(e.target.value) : null
            setCategoryId(next)
            load(keyword, next, 0)
          }}
          className={`${inputCls} sm:w-48 bg-white`}
        >
          <option value="">Tất cả loại hàng</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="min-h-11 px-4 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          Tìm
        </button>
      </form>

      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      {/* Bảng trên máy tính */}
      <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500 text-left">
            <tr>
              <th className="px-4 py-3">Mẫu</th>
              <th className="px-4 py-3">Loại / Chất liệu</th>
              <th className="px-4 py-3 text-right">Giá sỉ</th>
              <th className="px-4 py-3 text-right">Giá vốn</th>
              <th className="px-4 py-3 text-center">Biến thể</th>
              <th className="px-4 py-3 text-right">Tổng tồn</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 w-24"></th>
            </tr>
          </thead>
          <tbody>
            {!loading &&
              items.map((p) => (
                <tr key={p.id} className="border-t border-slate-100 hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {p.imageUrl ? (
                        <img src={p.imageUrl} alt={p.name} className="w-10 h-12 rounded-lg object-cover border border-slate-200" />
                      ) : (
                        <div className="w-10 h-12 rounded-lg bg-slate-100 border border-slate-200 shrink-0" />
                      )}
                      <div>
                        <Link to={`/admin/products/${p.id}`} className="font-semibold text-slate-900 hover:text-sky-brand">
                          {p.name}
                        </Link>
                        <div className="text-xs font-mono text-slate-500">{p.code}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-slate-700">{p.categoryName ?? <span className="text-slate-400">—</span>}</div>
                    {p.material && <div className="text-xs text-slate-500">{p.material}</div>}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-sky-brand tabular-nums">{formatVnd(p.wholesalePrice)}</td>
                  <td className="px-4 py-3 text-right text-slate-600 tabular-nums">{formatVnd(p.purchasePrice)}</td>
                  <td className="px-4 py-3 text-center tabular-nums text-slate-600">{p.variantCount}</td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {p.unlimited ? (
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">Hàng xưởng</span>
                    ) : (
                      <span className="font-medium text-slate-800">{p.totalStock}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Badge on={p.active} />
                  </td>
                  <td className="px-4 py-3">
                    <RowActions onEdit={() => navigate(`/admin/products/${p.id}`)} onDelete={() => handleDelete(p)} />
                  </td>
                </tr>
              ))}
            {!loading && items.length === 0 && <EmptyRow cols={8} />}
          </tbody>
        </table>
      </div>

      {/* Danh sách thẻ trên điện thoại */}
      <div className="md:hidden space-y-3">
        {!loading &&
          items.map((p) => (
            <div key={p.id} className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-start gap-3">
                {p.imageUrl ? (
                  <img src={p.imageUrl} alt={p.name} className="w-14 h-16 rounded-lg object-cover border border-slate-200 shrink-0" />
                ) : (
                  <div className="w-14 h-16 rounded-lg bg-slate-100 border border-slate-200 shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <Link to={`/admin/products/${p.id}`} className="font-semibold text-slate-900 block truncate">
                    {p.name}
                  </Link>
                  <div className="text-xs font-mono text-slate-500">
                    {p.code}
                    {p.categoryName ? ` · ${p.categoryName}` : ''}
                    {p.material ? ` · ${p.material}` : ''}
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-sm">
                    <span className="font-bold text-sky-brand tabular-nums">{formatVnd(p.wholesalePrice)}</span>
                    <span className="text-xs text-slate-400 tabular-nums">vốn {formatVnd(p.purchasePrice)}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <Badge on={p.active} />
                  <span>{p.variantCount} biến thể</span>
                  <span>· {p.unlimited ? 'Hàng xưởng' : `Tồn ${p.totalStock}`}</span>
                </div>
                <RowActions onEdit={() => navigate(`/admin/products/${p.id}`)} onDelete={() => handleDelete(p)} />
              </div>
            </div>
          ))}
        {!loading && items.length === 0 && <p className="text-center text-slate-400 py-8">Chưa có mẫu quần áo nào</p>}
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        totalElements={totalElements}
        onChange={(nextPage) => load(keyword, categoryId, nextPage)}
      />
    </div>
  )
}
