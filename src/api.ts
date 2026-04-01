import { ShopSavvyDataAPI, type ProductDetails, type ProductWithOffers } from "@shopsavvy/sdk"

export interface Deal {
  path: string
  title: string
  subtitle?: string
  description?: string
  emoji?: string
  grade: { letter: string; suffix?: string; value: number; justification?: string }
  pricing: { current: number; original?: number; currency: string }
  retailer: { name: string }
  product?: string
  url: string
  image?: { url: string }
  votes: { upvotes: number; downvotes: number; score: number }
  comment_count: number
  tags?: { slug: string; display: string }[]
  expires_at?: string
  created_at: string
}

interface DealsResponse {
  success: boolean
  deals: Deal[]
  pagination: { total: number; has_more: boolean; limit: number; offset: number }
}

const apiKey = process.env.SHOPSAVVY_API_KEY || ""

const api = new ShopSavvyDataAPI({ apiKey })

export async function searchProducts({ query, limit = 5 }: {
  query: string
  limit?: number
}): Promise<ProductDetails[]> {
  const result = await api.searchProducts(query, { limit })
  return result.data || []
}

export async function getProductOffers({ identifier }: {
  identifier: string
}): Promise<ProductWithOffers[]> {
  const result = await api.getCurrentOffers(identifier)
  return result.data || []
}

export async function getDeals({ limit = 5 }: {
  limit?: number
} = {}): Promise<Deal[]> {
  const params = new URLSearchParams({ sort: "hot", limit: String(limit) })
  const response = await fetch(`https://api.shopsavvy.com/v1/deals?${params}`, {
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
  })
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`)
  }
  const data = (await response.json()) as DealsResponse
  return data.deals || []
}

/** Get the slug from a product (exists at runtime but not in SDK types) */
export function getProductSlug(product: ProductDetails | ProductWithOffers): string | undefined {
  return (product as any).slug
}
