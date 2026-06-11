import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function toArabicNumerals(num: number): string {
  return num.toString().replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[parseInt(d)])
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' }).format(date)
}

export function getGradeFromScore(score: number): 'A+' | 'A' | 'B+' | 'B' | 'C' {
  if (score >= 95) return 'A+'
  if (score >= 85) return 'A'
  if (score >= 75) return 'B+'
  if (score >= 65) return 'B'
  return 'C'
}

export function getGradeColor(grade: string): string {
  switch(grade) {
    case 'A+': return 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950 dark:text-emerald-400'
    case 'A': return 'text-green-600 bg-green-50 dark:bg-green-950 dark:text-green-400'
    case 'B+': return 'text-blue-600 bg-blue-50 dark:bg-blue-950 dark:text-blue-400'
    case 'B': return 'text-amber-600 bg-amber-50 dark:bg-amber-950 dark:text-amber-400'
    default: return 'text-red-600 bg-red-50 dark:bg-red-950 dark:text-red-400'
  }
}
