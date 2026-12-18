import axios from 'axios'

export const apiClient = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('quanao_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !window.location.pathname.startsWith('/login')) {
      localStorage.removeItem('quanao_token')
      localStorage.removeItem('quanao_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

/** Khuôn trả về chuẩn cho mọi API có phân trang. */
export interface PageResponse<T> {
  items: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

/** Lấy thông báo lỗi chuẩn từ ApiError của backend. */
export function errorMessage(e: unknown): string {
  const err = e as { response?: { data?: { message?: string } } }
  return err.response?.data?.message ?? 'Có lỗi xảy ra, vui lòng thử lại'
}
