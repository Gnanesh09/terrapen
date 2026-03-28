import axios from "axios"
import { Article, ArticlesResponse } from "@/types"

const API = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
  timeout: 30000,
})

export async function getArticles(params?: {
  limit?: number
  category?: string
}): Promise<ArticlesResponse> {
  const { data } = await API.get("/publish/articles", { params })
  return data
}

export async function getArticle(id: string): Promise<Article> {
  const { data } = await API.get(`/publish/articles/${id}`)
  return data
}