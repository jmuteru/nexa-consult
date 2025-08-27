import { create } from "zustand"
import { devtools } from "zustand/middleware"
import type { AppState, Interview, TranscriptSegment, Tag } from "./types"

interface AppStore extends AppState {
  // action definitions
  setCurrentInterview: (interview: Interview | null) => void
  setSelectedSegment: (segment: TranscriptSegment | null) => void
  setIsPlaying: (playing: boolean) => void
  setCurrentTime: (time: number) => void
  setSearchQuery: (query: string) => void
  addTag: (tag: Tag) => void
  removeTag: (tagId: string) => void
  updateTag: (tagId: string, updates: Partial<Tag>) => void
}

export const useAppStore = create<AppStore>()(
  devtools(
    (set) => ({
      // default /init states
      currentInterview: null,
      selectedSegment: null,
      isPlaying: false,
      currentTime: 0,
      searchQuery: "",
      tags: [],

      // actions
      setCurrentInterview: (interview) => set({ currentInterview: interview }, false, "setCurrentInterview"),

      setSelectedSegment: (segment) => set({ selectedSegment: segment }, false, "setSelectedSegment"),

      setIsPlaying: (playing) => set({ isPlaying: playing }, false, "setIsPlaying"),

      setCurrentTime: (time) => set({ currentTime: time }, false, "setCurrentTime"),

      setSearchQuery: (query) => set({ searchQuery: query }, false, "setSearchQuery"),

      addTag: (tag) => set((state) => ({ tags: [...state.tags, tag] }), false, "addTag"),

      removeTag: (tagId) =>
        set((state) => ({ tags: state.tags.filter((tag) => tag.id !== tagId) }), false, "removeTag"),

      updateTag: (tagId, updates) =>
        set(
          (state) => ({
            tags: state.tags.map((tag) => (tag.id === tagId ? { ...tag, ...updates } : tag)),
          }),
          false,
          "updateTag",
        ),
    }),
    { name: "hr-interview-store" },
  ),
)
