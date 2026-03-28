export interface Article {
  id: string
  pipeline_id?: string
  headline: string
  body_long: string
  body_short: string
  body_bullets: string[]
  tags: string[]
  category: string
  author: string
  status: string
  localized_versions: Record<string, LocalizedVersion>
  published_at: string
  created_at: string
}

export interface LocalizedVersion {
  language: string
  title: string
  body: string
  summary: string
  bullets: string[]
}

export interface ArticlesResponse {
  articles: Article[]
  total: number
}

export type Category =
  | "all"
  | "markets"
  | "economy"
  | "tech"
  | "finance"
  | "world"
  | "general"