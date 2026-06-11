export type Role = 'super_admin' | 'dar_admin' | 'sheikh' | 'parent' | 'student'

export interface User {
  id: string
  name: string
  nameAr: string
  email: string
  role: Role
  avatar?: string
  darId?: string
}

export interface Dar {
  id: string
  name: string
  nameAr: string
  plan: 'free' | 'pro' | 'enterprise'
  studentsCount: number
  circlesCount: number
  createdAt: string
}

export interface Circle {
  id: string
  darId: string
  nameAr: string
  sheikhId: string
  assistantId?: string
  studentsCount: number
  days: string[]
  time: string
  ageGroup: string
  status: 'active' | 'inactive'
}

export interface JuzProgress {
  juzNumber: number
  pagesMemorized: number
  totalPages: number
  percentage: number
}

export interface Badge {
  id: string
  type: string
  unlockedAt?: string
  locked: boolean
}

export interface Student {
  id: string
  darId: string
  circleId: string
  nameAr: string
  birthDate: string
  age: number
  phone: string
  parentPhone: string
  address: string
  school: string
  gradeLevel: string
  avatar?: string
  status: 'active' | 'inactive' | 'graduated'
  joinDate: string
  currentJuz: number
  currentSurah: string
  lastPage: number
  totalPagesMemorized: number
  dailyTarget: number
  memorizationScore: number
  tajweedScore: number
  reviewScore: number
  commitmentScore: number
  totalScore: number
  grade: string
  points: number
  badges: Badge[]
  rank: number
  juzProgress: JuzProgress[]
}

export interface AttendanceRecord {
  id: string
  studentId: string
  circleId: string
  date: string
  status: 'present' | 'absent' | 'late' | 'excused'
  notes?: string
}

export interface MemorizationSession {
  id: string
  studentId: string
  sheikhId: string
  circleId: string
  date: string
  newMemorizationFrom: string
  newMemorizationTo: string
  reviewFrom: string
  reviewTo: string
  score: number
  tajweedNote: string
  notes?: string
}
