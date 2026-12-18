import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Menu, Package, Palette, ShoppingBag, Store, LogOut, X } from 'lucide-react'

const navItems = [
  { to: '/admin', label: 'Tổng quan', icon: LayoutDashboard },
  { to: '/admin/catalog', label: 'Danh mục & Thuộc tính', icon: Palette },
  { to: '/admin/products', label: 'Mẫu quần áo & Kho', icon: Package },
  { to: '/admin/sales', label: 'Sổ bán hàng', icon: ShoppingBag },
]

export function AdminLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  // open = menu trượt trên điện thoại đang mở hay đóng
  const [open, setOpen] = useState(false)

  // Mỗi khi đổi trang thì tự đóng menu (chỉ có tác dụng trên điện thoại)
  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  const handleLogout = () => {
    localStorage.removeItem('quanao_token')
    localStorage.removeItem('quanao_user')
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      {/* Thanh đầu trang: chỉ hiện trên điện thoại/máy tính bảng (dưới 1024px) */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center gap-3 bg-[#0F172A] text-white px-4 h-14">
        <button
          onClick={() => setOpen(true)}
          aria-label="Mở menu"
          className="w-11 h-11 -ml-2 flex items-center justify-center rounded-lg hover:bg-slate-800 cursor-pointer"
        >
          <Menu className="w-6 h-6" />
        </button>
        <span className="font-bold">QuanAo Sỉ</span>
      </header>

      {/* Lớp nền mờ khi menu mở trên điện thoại */}
      {open && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setOpen(false)} aria-hidden="true" />
      )}

      {/* Sidebar: trên điện thoại là menu trượt, từ 1024px trở lên là cột cố định */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0F172A] text-slate-100 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-6 py-5 border-b border-slate-800 flex items-start justify-between">
          <div>
            <div className="text-lg font-bold tracking-tight text-white">QuanAo Sỉ</div>
            <div className="text-xs text-slate-400 mt-0.5">Sổ quản lý Chủ tiệm</div>
          </div>
          <button
            onClick={() => setOpen(false)}
            aria-label="Đóng menu"
            className="lg:hidden w-11 h-11 -mr-3 -mt-2 flex items-center justify-center rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 px-3 min-h-11 rounded-lg text-sm font-medium transition-colors ${
                  active ? 'bg-[#0284C7] text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            )
          })}

          <div className="pt-4 mt-4 border-t border-slate-800">
            <Link
              to="/shop"
              className="flex items-center gap-3 px-3 min-h-11 rounded-lg text-sm font-medium text-emerald-400 hover:bg-slate-800 transition-colors"
            >
              <Store className="w-4 h-4" />
              Mở Kệ hàng /Shop
            </Link>
          </div>
        </nav>

        <div className="p-3 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 min-h-11 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Đăng xuất
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  )
}