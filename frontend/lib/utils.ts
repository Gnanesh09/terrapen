import { formatDistanceToNow, format } from "date-fns"

export function timeAgo(dateStr: string): string {
  try {
    return formatDistanceToNow(new Date(dateStr), { addSuffix: true })
  } catch {
    return "recently"
  }
}

export function formatDate(dateStr: string): string {
  try {
    return format(new Date(dateStr), "MMM d, yyyy • h:mm a")
  } catch {
    return ""
  }
}

export function categoryColor(cat: string): string {
  const map: Record<string, string> = {
    markets: "bg-green-100 text-green-800",
    economy: "bg-blue-100 text-blue-800",
    tech: "bg-purple-100 text-purple-800",
    finance: "bg-yellow-100 text-yellow-800",
    world: "bg-red-100 text-red-800",
    general: "bg-gray-100 text-gray-800",
  }
  return map[cat?.toLowerCase()] || "bg-gray-100 text-gray-800"
}

export function categoryDot(cat: string): string {
  const map: Record<string, string> = {
    markets: "bg-green-500",
    economy: "bg-blue-500",
    tech: "bg-purple-500",
    finance: "bg-yellow-500",
    world: "bg-red-500",
    general: "bg-gray-500",
  }
  return map[cat?.toLowerCase()] || "bg-gray-500"
}

export const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  hi: "हिंदी",
  ta: "தமிழ்",
  te: "తెలుగు",
  bn: "বাংলা",
  mr: "मराठी",
}