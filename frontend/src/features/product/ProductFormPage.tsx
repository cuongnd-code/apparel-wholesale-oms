import { FormEvent, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Save, Sparkles, Upload, X } from 'lucide-react'
import { Field, inputCls } from '../../components/ui'
import { errorMessage } from '../../lib/apiClient'
import { categoryApi, colorApi, sizeApi } from '../catalog/api'
import type { CategoryItem, ColorItem, SizeItem } from '../catalog/types'
import { productApi } from './api'
import type { VariantItem } from './types'

const SIZE_PRESETS: { label: string; names: string[] }[] = [
  { label: 'Áo S–XL', names: ['S', 'M', 'L', 'XL'] },
  { label: 'Quần 28–32', names: ['28', '29', '30', '31', '32'] },
  { label: 'Trẻ em 1–5', names: ['1', '2', '3', '4', '5'] },
  { label: 'Freesize', names: ['Freesize'] },
]

export function ProductFormPage() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()

  const [allCategories, setAllCategories] = useState<CategoryItem[]>([])
  const [allColors, setAllColors] = useState<ColorItem[]>([])
  const [allSizes, setAllSizes] = useState<SizeItem[]>([])

  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState<number | null>(null)
  const [material, setMaterial] = useState('')
  const [wholesalePrice, setWholesalePrice] = useState('0')
  const [purchasePrice, setPurchasePrice] = useState('0')
  const [unlimited, setUnlimited] = useState(false)
  const [active, setActive] = useState(true)
  const [imageUrl, setImageUrl] = useState('')
  const [note, setNote] = useState('')

  const [selectedColorIds, setSelectedColorIds] = useState<number[]>([])
  const [selectedSizeIds, setSelectedSizeIds] = useState<number[]>([])
  const [variants, setVariants] = useState<VariantItem[]>([])

  // Ô gõ tạo nhanh ngay trong form
  const [newCategoryName, setNewCategoryName] = useState('')
  const [newColorName, setNewColorName] = useState('')
  const [newColorHex, setNewColorHex] = useState('#0F172A')
  const [newSizeName, setNewSizeName] = useState('')

  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function init() {
      try {
        const [catList, cList, sList] = await Promise.all([categoryApi.list(), colorApi.list(), sizeApi.list()])
        setAllCategories(catList.filter((c) => c.active))
        setAllColors(cList.filter((c) => c.active))
        setAllSizes(sList.filter((s) => s.active))

        if (id) {
          const detail = await productApi.getById(Number(id))
          setCode(detail.code)
          setName(detail.name)
          setCategoryId(detail.categoryId)
          setMaterial(detail.material ?? '')
          setWholesalePrice(String(detail.wholesalePrice))
          setPurchasePrice(String(detail.purchasePrice))
          setUnlimited(detail.unlimited)
          setActive(detail.active)
          setImageUrl(detail.imageUrl ?? '')
          setNote(detail.note ?? '')
          setSelectedColorIds(detail.colorIds)
          setSelectedSizeIds(detail.sizeIds)
          setVariants(detail.variants)
        }
      } catch (e) {
        setError(errorMessage(e))
      }
    }
    init()
  }, [id])

  function toggle(list: number[], setList: (v: number[]) => void, targetId: number) {
    setList(list.includes(targetId) ? list.filter((x) => x !== targetId) : [...list, targetId])
  }

  async function quickAddCategory() {
    const trimmed = newCategoryName.trim()
    if (!trimmed) return
    setError('')
    const existing = allCategories.find((c) => c.name.toLowerCase() === trimmed.toLowerCase())
    if (existing) {
      setCategoryId(existing.id)
      setNewCategoryName('')
      return
    }
    try {
      const created = await categoryApi.create({ name: trimmed, active: true })
      setAllCategories((prev) => [...prev, created])
      setCategoryId(created.id)
      setNewCategoryName('')
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  async function quickAddColor() {
    const trimmed = newColorName.trim()
    if (!trimmed) return
    setError('')
    const existing = allColors.find((c) => c.name.toLowerCase() === trimmed.toLowerCase())
    if (existing) {
      if (!selectedColorIds.includes(existing.id)) setSelectedColorIds((prev) => [...prev, existing.id])
      setNewColorName('')
      return
    }
    try {
      const created = await colorApi.create({ name: trimmed, hexCode: newColorHex, active: true })
      setAllColors((prev) => [...prev, created])
      setSelectedColorIds((prev) => [...prev, created.id])
      setNewColorName('')
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  async function quickAddSize() {
    const trimmed = newSizeName.trim()
    if (!trimmed) return
    setError('')
    const existing = allSizes.find((s) => s.name.toLowerCase() === trimmed.toLowerCase())
    if (existing) {
      if (!selectedSizeIds.includes(existing.id)) setSelectedSizeIds((prev) => [...prev, existing.id])
      setNewSizeName('')
      return
    }
    try {
      const created = await sizeApi.create({ name: trimmed, sortOrder: allSizes.length + 1, active: true })
      setAllSizes((prev) => [...prev, created])
      setSelectedSizeIds((prev) => [...prev, created.id])
      setNewSizeName('')
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  async function applySizePreset(names: string[]) {
    setError('')
    try {
      let currentSizes = [...allSizes]
      const nextSelected = new Set(selectedSizeIds)
      for (let i = 0; i < names.length; i++) {
        const target = names[i]
        let found = currentSizes.find((s) => s.name.toLowerCase() === target.toLowerCase())
        if (!found) {
          found = await sizeApi.create({ name: target, sortOrder: currentSizes.length + 1, active: true })
          currentSizes = [...currentSizes, found]
        }
        nextSelected.add(found.id)
      }
      setAllSizes(currentSizes)
      setSelectedSizeIds(Array.from(nextSelected))
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const url = await productApi.uploadImage(file)
      setImageUrl(url)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const payload = {
        code,
        name,
        categoryId,
        material: material.trim() || null,
        wholesalePrice: Number(wholesalePrice) || 0,
        purchasePrice: Number(purchasePrice) || 0,
        unlimited,
        active,
        imageUrl: imageUrl.trim() || null,
        note: note.trim() || null,
        colorIds: selectedColorIds,
        sizeIds: selectedSizeIds,
      }
      if (isEdit) {
        const updated = await productApi.update(Number(id), payload)
        setVariants(updated.variants)
      } else {
        await productApi.create(payload)
      }
      navigate('/admin/products')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const expectedColors = Math.max(selectedColorIds.length, 1)
  const expectedSizes = Math.max(selectedSizeIds.length, 1)
  const expectedCount = expectedColors * expectedSizes
  const activeVariants = variants.filter((v) => v.active)

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to="/admin/products"
          aria-label="Quay lại danh sách"
          className="w-11 h-11 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{isEdit ? 'Sửa mẫu quần áo' : 'Thêm mẫu quần áo mới'}</h1>
          <p className="text-sm text-slate-500">Chọn hoặc gõ thêm nhanh Loại, Màu, Size ngay tại đây.</p>
        </div>
      </div>

      <form onSubmit={submit} className="space-y-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <h2 className="font-semibold text-slate-900">Thông tin cơ bản</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Mã mẫu (VD: AT-101)">
              <input value={code} onChange={(e) => setCode(e.target.value)} required maxLength={50} className={inputCls} />
            </Field>
            <Field label="Tên mẫu">
              <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={200} className={inputCls} />
            </Field>
            <Field label="Loại sản phẩm">
              <div className="space-y-2">
                <select
                  value={categoryId ?? ''}
                  onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : null)}
                  className={`${inputCls} bg-white`}
                >
                  <option value="">-- Chưa phân loại --</option>
                  {allCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <input
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        quickAddCategory()
                      }
                    }}
                    placeholder="Gõ loại mới (VD: Áo thun)..."
                    className={`${inputCls} text-sm`}
                  />
                  <button
                    type="button"
                    onClick={quickAddCategory}
                    className="min-h-11 px-3 rounded-lg border border-slate-300 bg-slate-50 text-sm font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
                  >
                    + Thêm
                  </button>
                </div>
              </div>
            </Field>
            <Field label="Chất liệu / Vải (tùy chọn)">
              <input
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                maxLength={150}
                placeholder="VD: Cotton 100%, Kaki, Jean..."
                className={inputCls}
              />
            </Field>
            <Field label="Giá sỉ (VNĐ)">
              <input
                type="number"
                min={0}
                step={1000}
                value={wholesalePrice}
                onChange={(e) => setWholesalePrice(e.target.value)}
                required
                className={inputCls}
              />
            </Field>
            <Field label="Giá vốn (VNĐ — chỉ Chủ tiệm thấy)">
              <input
                type="number"
                min={0}
                step={1000}
                value={purchasePrice}
                onChange={(e) => setPurchasePrice(e.target.value)}
                required
                className={inputCls}
              />
            </Field>
          </div>

          <Field label="Ảnh mẫu quần áo (JPG, PNG, WebP tối đa 5MB)">
            <div className="flex flex-col sm:flex-row items-start gap-4">
              {imageUrl ? (
                <div className="relative shrink-0">
                  <img
                    src={imageUrl}
                    alt={name || 'Ảnh mẫu'}
                    className="w-24 h-32 rounded-lg object-cover border border-slate-200 bg-slate-50"
                  />
                  <button
                    type="button"
                    onClick={() => setImageUrl('')}
                    aria-label="Xóa ảnh"
                    className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center hover:bg-red-600 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="w-24 h-32 rounded-lg border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-xs text-slate-400 shrink-0 text-center px-2">
                  Chưa có ảnh
                </div>
              )}

              <div className="flex-1 w-full space-y-2">
                <label className="inline-flex items-center gap-2 min-h-11 px-4 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer">
                  <Upload className="w-4 h-4" />
                  {uploading ? 'Đang tải ảnh lên...' : 'Chọn ảnh từ máy'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
                <input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Hoặc dán link ảnh (https://...)"
                  className={inputCls}
                />
              </div>
            </div>
          </Field>

          <Field label="Ghi chú">
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-sky-brand"
            />
          </Field>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="flex items-center gap-2 min-h-11 text-sm text-slate-700 cursor-pointer">
              <input type="checkbox" className="w-5 h-5" checked={unlimited} onChange={(e) => setUnlimited(e.target.checked)} />
              Hàng xưởng không giới hạn
            </label>
            <label className="flex items-center gap-2 min-h-11 text-sm text-slate-700 cursor-pointer">
              <input type="checkbox" className="w-5 h-5" checked={active} onChange={(e) => setActive(e.target.checked)} />
              Đang mở bán
            </label>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-semibold text-slate-900">Biến thể Màu × Size</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Bỏ trống Màu → tự gán "Mặc định". Bỏ trống Size → tự gán "Freesize".
              </p>
            </div>
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 tabular-nums">
              Sẽ tạo {expectedCount} biến thể
            </span>
          </div>

          {/* MÀU SẮC */}
          <div className="space-y-2.5">
            <div className="text-sm font-medium text-slate-700">Màu sắc</div>
            <div className="flex flex-wrap gap-2">
              {allColors.map((c) => {
                const on = selectedColorIds.includes(c.id)
                return (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => toggle(selectedColorIds, setSelectedColorIds, c.id)}
                    className={`inline-flex items-center gap-2 min-h-11 px-3.5 rounded-lg border text-sm font-medium cursor-pointer transition-colors ${
                      on
                        ? 'border-sky-brand bg-sky-50 text-sky-brand'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full border border-slate-300" style={{ background: c.hexCode ?? '#fff' }} />
                    {c.name}
                  </button>
                )
              })}
            </div>
            <div className="flex gap-2 max-w-md pt-1">
              <input
                type="color"
                value={newColorHex}
                onChange={(e) => setNewColorHex(e.target.value)}
                aria-label="Chọn mã màu mới"
                className="h-11 w-12 rounded-lg border border-slate-300 cursor-pointer shrink-0"
              />
              <input
                value={newColorName}
                onChange={(e) => setNewColorName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    quickAddColor()
                  }
                }}
                placeholder="Gõ màu mới (VD: Xanh rêu, Be sữa)..."
                className={inputCls}
              />
              <button
                type="button"
                onClick={quickAddColor}
                className="inline-flex items-center gap-1 min-h-11 px-3.5 rounded-lg border border-slate-300 bg-slate-50 text-sm font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Thêm
              </button>
            </div>
          </div>

          {/* KÍCH CỠ */}
          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-medium text-slate-700">Kích cỡ (Size)</div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-xs text-slate-500 mr-1">
                  <Sparkles className="w-3.5 h-3.5" /> Chọn nhanh:
                </span>
                {SIZE_PRESETS.map((preset) => (
                  <button
                    type="button"
                    key={preset.label}
                    onClick={() => applySizePreset(preset.names)}
                    className="px-2.5 py-1.5 rounded-full text-xs font-medium border border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-brand hover:text-sky-brand cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {allSizes.map((s) => {
                const on = selectedSizeIds.includes(s.id)
                return (
                  <button
                    type="button"
                    key={s.id}
                    onClick={() => toggle(selectedSizeIds, setSelectedSizeIds, s.id)}
                    className={`min-h-11 min-w-14 px-3.5 rounded-lg border text-sm font-medium cursor-pointer transition-colors ${
                      on
                        ? 'border-sky-brand bg-sky-50 text-sky-brand'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {s.name}
                  </button>
                )
              })}
            </div>

            <div className="flex gap-2 max-w-md pt-1">
              <input
                value={newSizeName}
                onChange={(e) => setNewSizeName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    quickAddSize()
                  }
                }}
                placeholder="Gõ size mới (VD: 2XL, 34, 10-12kg)..."
                className={inputCls}
              />
              <button
                type="button"
                onClick={quickAddSize}
                className="inline-flex items-center gap-1 min-h-11 px-3.5 rounded-lg border border-slate-300 bg-slate-50 text-sm font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Thêm
              </button>
            </div>
          </div>

          {isEdit && activeVariants.length > 0 && (
            <div className="pt-3 border-t border-slate-100">
              <div className="text-sm font-medium text-slate-700 mb-2">Biến thể hiện có ({activeVariants.length})</div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-slate-500 text-left">
                    <tr>
                      <th className="px-3 py-2">Màu</th>
                      <th className="px-3 py-2">Size</th>
                      <th className="px-3 py-2 text-right">Tồn kho</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeVariants.map((v) => (
                      <tr key={v.id} className="border-t border-slate-100">
                        <td className="px-3 py-2 flex items-center gap-2">
                          <span className="w-4 h-4 rounded-full border border-slate-300" style={{ background: v.colorHex ?? '#fff' }} />
                          {v.colorName}
                        </td>
                        <td className="px-3 py-2 font-medium">{v.sizeName}</td>
                        <td className="px-3 py-2 text-right tabular-nums">{v.stockQuantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {error && (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 min-h-11 px-6 rounded-lg bg-sky-brand text-white text-sm font-medium hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4" /> {saving ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : 'Tạo mẫu quần áo'}
          </button>
          <Link
            to="/admin/products"
            className="inline-flex items-center min-h-11 px-5 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Hủy
          </Link>
        </div>
      </form>
    </div>
  )
}
