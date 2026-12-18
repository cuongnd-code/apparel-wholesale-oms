import { useState } from 'react'
import { CategoriesTab } from './CategoriesTab'
import { ColorsTab } from './ColorsTab'
import { SizesTab } from './SizesTab'

type Tab = 'categories' | 'colors' | 'sizes'

const TABS: { key: Tab; label: string }[] = [
  { key: 'categories', label: 'Loại sản phẩm' },
  { key: 'colors', label: 'Màu sắc' },
  { key: 'sizes', label: 'Kích cỡ (Size)' },
]

export function CatalogPage() {
  const [tab, setTab] = useState<Tab>('categories')

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Danh mục &amp; Thuộc tính</h1>
      <p className="text-sm text-slate-500 mt-1">
        Quản lý loại sản phẩm, màu sắc và kích cỡ. Bạn cũng có thể gõ thêm nhanh ngay trong form tạo mẫu quần áo.
      </p>

      <div className="flex gap-2 mt-6 border-b border-slate-200 overflow-x-auto">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-4 min-h-11 text-sm font-medium -mb-px border-b-2 whitespace-nowrap cursor-pointer ${
              tab === key ? 'border-sky-brand text-sky-brand' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === 'categories' && <CategoriesTab />}
        {tab === 'colors' && <ColorsTab />}
        {tab === 'sizes' && <SizesTab />}
      </div>
    </div>
  )
}
