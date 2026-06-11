import { create } from 'zustand'
import type { AttendanceRecord } from '@/types'
import { mockAttendance } from '@/lib/mock-data'

interface AttendanceState {
  records: AttendanceRecord[]
  getRecordsByStudent: (studentId: string) => AttendanceRecord[]
  getRecordsByCircle: (circleId: string) => AttendanceRecord[]
  getRecordsByDate: (date: string) => AttendanceRecord[]
}

export const useAttendanceStore = create<AttendanceState>()((_, get) => ({
  records: mockAttendance,
  getRecordsByStudent: (studentId) => get().records.filter(r => r.studentId === studentId),
  getRecordsByCircle: (circleId) => get().records.filter(r => r.circleId === circleId),
  getRecordsByDate: (date) => get().records.filter(r => r.date === date),
}))
