import { clsx, type ClassValue } from "clsx"
// import { twMerg } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}