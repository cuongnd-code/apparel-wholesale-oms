export interface ColorItem {
  id: number
  name: string
  hexCode: string | null
  active: boolean
  usedByModels: number
}

export interface ColorPayload {
  name: string
  hexCode: string | null
  active: boolean
}

export interface SizeItem {
  id: number
  name: string
  sortOrder: number
  active: boolean
  usedByModels: number
}

export interface SizePayload {
  name: string
  sortOrder: number
  active: boolean
}

export interface CategoryItem {
  id: number
  name: string
  active: boolean
  usedByModels: number
}

export interface CategoryPayload {
  name: string
  active: boolean
}
