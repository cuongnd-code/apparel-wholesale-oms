import { Link, Outlet } from 'react-router-dom'
import { Store } from 'lucide-react'

export function ShopLayout() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-[#0F172A] text-white sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/shop" className="flex items-center gap-2.5 font-bold text-lg">
            <Store className="w-5 h-5 text-sky-400" />
            <span>Kệ Hàng Bán Sỉ</span>
          </Link>
          <Link
            to="/admin"
            className="text-xs px-3 py-1.5 rounded-md bg-slate-800 text-slate-200 hover:bg-slate-700 transition-colors"
          >
            Quản trị Chủ tiệm
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
