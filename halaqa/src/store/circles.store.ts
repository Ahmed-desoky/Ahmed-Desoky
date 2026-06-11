import { create } from 'zustand'
import type { Circle } from '@/types'
import { mockCircles } from '@/lib/mock-data'

interface CirclesState {
  circles: Circle[]
  selectedCircleId: string | null
  setSelectedCircle: (id: string | null) => void
  getCircleById: (id: string) => Circle | undefined
}

export const useCirclesStore = create<CirclesState>()((set, get) => ({
  circles: mockCircles,
  selectedCircleId: null,
  setSelectedCircle: (id) => set({ selectedCircleId: id }),
  getCircleById: (id) => get().circles.find(c => c.id === id),
}))
