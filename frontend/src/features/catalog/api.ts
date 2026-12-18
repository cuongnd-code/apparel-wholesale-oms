import { apiClient } from '../../lib/apiClient'
import type { CategoryItem, CategoryPayload, ColorItem, ColorPayload, SizeItem, SizePayload } from './types'

export const colorApi = {
  list: () => apiClient.get<ColorItem[]>('/admin/colors').then((r) => r.data),
  create: (body: ColorPayload) => apiClient.post<ColorItem>('/admin/colors', body).then((r) => r.data),
  update: (id: number, body: ColorPayload) =>
    apiClient.put<ColorItem>(`/admin/colors/${id}`, body).then((r) => r.data),
  remove: (id: number) => apiClient.delete(`/admin/colors/${id}`),
}

export const sizeApi = {
  list: () => apiClient.get<SizeItem[]>('/admin/sizes').then((r) => r.data),
  create: (body: SizePayload) => apiClient.post<SizeItem>('/admin/sizes', body).then((r) => r.data),
  update: (id: number, body: SizePayload) =>
    apiClient.put<SizeItem>(`/admin/sizes/${id}`, body).then((r) => r.data),
  remove: (id: number) => apiClient.delete(`/admin/sizes/${id}`),
}

export const categoryApi = {
  list: () => apiClient.get<CategoryItem[]>('/admin/categories').then((r) => r.data),
  create: (body: CategoryPayload) => apiClient.post<CategoryItem>('/admin/categories', body).then((r) => r.data),
  update: (id: number, body: CategoryPayload) =>
    apiClient.put<CategoryItem>(`/admin/categories/${id}`, body).then((r) => r.data),
  remove: (id: number) => apiClient.delete(`/admin/categories/${id}`),
}
