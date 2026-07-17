import { create } from 'zustand'

interface ProfileState {
  isOpen: boolean
  profileId: string | null
  openProfile: (userId: string) => void
  closeProfile: () => void
}

export const useProfileStore = create<ProfileState>((set) => ({
  isOpen: false,
  profileId: null,
  openProfile: (userId: string) => set({ isOpen: true, profileId: userId }),
  closeProfile: () => set({ isOpen: false, profileId: null }),
}))
