import { create } from 'zustand'
import type { Student } from '@/types'
import { mockStudents } from '@/lib/mock-data'

interface StudentsState {
  students: Student[]
  selectedStudentId: string | null
  setSelectedStudent: (id: string | null) => void
  getStudentById: (id: string) => Student | undefined
  getStudentsByCircle: (circleId: string) => Student[]
}

export const useStudentsStore = create<StudentsState>()((set, get) => ({
  students: mockStudents,
  selectedStudentId: null,
  setSelectedStudent: (id) => set({ selectedStudentId: id }),
  getStudentById: (id) => get().students.find(s => s.id === id),
  getStudentsByCircle: (circleId) => get().students.filter(s => s.circleId === circleId),
}))
