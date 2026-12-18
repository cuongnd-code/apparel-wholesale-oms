import { ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AdminLayout } from './layouts/AdminLayout'
import { ShopLayout } from './layouts/ShopLayout'
import { LoginPage } from './pages/LoginPage'
import { DashboardPage } from './pages/DashboardPage'
import { ShopPage } from './pages/ShopPage'
import { CatalogPage } from './features/catalog/CatalogPage'
import { ProductListPage } from './features/product/ProductListPage'
import { ProductFormPage } from './features/product/ProductFormPage'

function isTokenValid(token: string | null): boolean {
  if (!token) return false
  try {
    const payload = JSON.parse(atob(token.split('.')[1])) as { exp?: number }
    return typeof payload.exp === 'number' && payload.exp * 1000 > Date.now()
  } catch {
    return false
  }
}

function RequireAuth({ children }: { children: ReactNode }) {
  const token = localStorage.getItem('quanao_token')
  if (!isTokenValid(token)) {
    localStorage.removeItem('quanao_token')
    localStorage.removeItem('quanao_user')
    return <Navigate to="/login" replace />
  }
  return <>{children}</>
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/admin"
          element={
            <RequireAuth>
              <AdminLayout />
            </RequireAuth>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="catalog" element={<CatalogPage />} />
          <Route path="products" element={<ProductListPage />} />
          <Route path="products/new" element={<ProductFormPage />} />
          <Route path="products/:id" element={<ProductFormPage />} />
          <Route path="sales" element={<div className="text-slate-600">Sổ bán hàng (Giai đoạn 2)</div>} />
        </Route>

        <Route path="/shop" element={<ShopLayout />}>
          <Route index element={<ShopPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
