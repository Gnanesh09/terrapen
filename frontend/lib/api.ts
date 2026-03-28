import axios from "axios"

const API = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
  timeout: 60000,
})

// Brief
export const submitBrief = async (data: BriefInput) => {
  const res = await API.post("/brief", data)
  return res.data
}

// Pipeline
export const getPipeline = async (id: string) => {
  const res = await API.get(`/pipeline/${id}`)
  return res.data
}

export const getCognition = async (id: string) => {
  const res = await API.get(`/pipeline/${id}/cognition`)
  return res.data
}

export const getTokens = async (id: string) => {
  const res = await API.get(`/pipeline/${id}/tokens`)
  return res.data
}

export const runCompliance = async (id: string) => {
  const res = await API.post(`/pipeline/${id}/compliance`)
  return res.data
}

// Review
export const submitReview = async (data: ReviewInput) => {
  const res = await API.post("/review", data)
  return res.data
}

// Adapters
export const getAdapters = async () => {
  const res = await API.get("/adapters")
  return res.data
}

export const registerAdapter = async (data: AdapterInput) => {
  const res = await API.post("/adapters", data)
  return res.data
}

export const checkAdapter = async (channel: string) => {
  const res = await API.get(`/adapters/${channel}`)
  return res.data
}

// Publish
export const publishContent = async (data: PublishInput) => {
  const res = await API.post("/publish", data)
  return res.data
}

export const getPublishedArticles = async (limit = 20) => {
  const res = await API.get("/publish/articles", { params: { limit } })
  return res.data
}

export const getAnalytics = async (id: string) => {
  const res = await API.get(`/analytics/${id}`)
  return res.data
}

// Types
export interface BriefInput {
  topic: string
  tone: string
  audience: string
  channels: string[]
  languages: string[]
  word_count: number
  compliance_domain: string
  category: string
  raw_data?: string
  custom_instructions?: string
}

export interface ReviewInput {
  pipeline_id: string
  gate: string
  decision: string
  modifications?: string
  reviewer: string
}

export interface PublishInput {
  pipeline_id: string
  channels: string[]
  language: string
  endpoint_overrides?: Record<string, string>
}

export interface AdapterInput {
  name: string
  url: string
  method: string
  headers: Record<string, string>
  auth_type: string
  auth_value?: string
  payload_template: Record<string, string>
}