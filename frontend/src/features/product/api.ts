import { apiClient, type PageResponse } from '../../lib/apiClient'
import type { ProductDetail, ProductPayload, ProductSummary } from './types'

export const productApi = {
  list: (q?: string, categoryId?: number | null, page = 0, size = 10) =>
    apiClient
      .get<PageResponse<ProductSummary>>('/admin/products', {
        params: {
          page,
          size,
          ...(q ? { q } : {}),
          ...(categoryId ? { categoryId } : {}),
        },
      })
      .then((r) => r.data),
  getById: (id: number) => apiClient.get<ProductDetail>(`/admin/products/${id}`).then((r) => r.data),
  create: (body: ProductPayload) => apiClient.post<ProductDetail>('/admin/products', body).then((r) => r.data),
  update: (id: number, body: ProductPayload) =>
    apiClient.put<ProductDetail>(`/admin/products/${id}`, body).then((r) => r.data),
  remove: (id: number) => apiClient.delete(`/admin/products/${id}`),
  uploadImage: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return apiClient
      .post<{ url: string }>('/admin/media/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data.url)
  },
}

export function formatVnd(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(amount) + 'đ'
}
