export interface VariantItem {
  id: number
  colorId: number
  colorName: string
  colorHex: string | null
  sizeId: number
  sizeName: string
  sizeSortOrder: number
  stockQuantity: number
  active: boolean
}

export interface ProductSummary {
  id: number
  code: string
  name: string
  categoryId: number | null
  categoryName: string | null
  material: string | null
  wholesalePrice: number
  purchasePrice: number
  unlimited: boolean
  active: boolean
  imageUrl: string | null
  variantCount: number
  totalStock: number
}

export interface ProductDetail {
  id: number
  code: string
  name: string
  categoryId: number | null
  categoryName: string | null
  material: string | null
  wholesalePrice: number
  purchasePrice: number
  unlimited: boolean
  active: boolean
  imageUrl: string | null
  note: string | null
  colorIds: number[]
  sizeIds: number[]
  variants: VariantItem[]
}

export interface ProductPayload {
  code: string
  name: string
  categoryId: number | null
  material: string | null
  wholesalePrice: number
  purchasePrice: number
  unlimited: boolean
  active: boolean
  imageUrl: string | null
  note: string | null
  colorIds: number[]
  sizeIds: number[]
}
