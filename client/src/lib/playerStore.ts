import { create } from 'zustand';
import type { Song } from '@shared/schema';

interface PlayerStore {
  currentSong: Song | null;
  isPlaying: boolean;
  queue: Song[];
  volume: number;
  
  // Actions
  play: (song: Song) => void;
  pause: () => void;
  resume: () => void;
  setQueue: (songs: Song[]) => void;
  addToQueue: (song: Song) => void;
  playNext: () => void;
  playPrev: () => void;
  setVolume: (vol: number) => void;
}

export const usePlayerStore = create<PlayerStore>((set, get) => ({
  currentSong: null,
  isPlaying: false,
  queue: [],
  volume: 1, // 0 to 1

  play: (song) => {
    // If playing a new song, ensure it's in the queue if the queue was empty
    const { queue } = get();
    if (queue.length === 0) {
      set({ queue: [song] });
    }
    set({ currentSong: song, isPlaying: true });
  },

  pause: () => set({ isPlaying: false }),
  
  resume: () => {
    if (get().currentSong) {
      set({ isPlaying: true });
    }
  },

  setQueue: (songs) => set({ queue: songs }),

  addToQueue: (song) => set((state) => ({ queue: [...state.queue, song] })),

  playNext: () => {
    const { queue, currentSong } = get();
    if (!currentSong || queue.length === 0) return;

    const currentIndex = queue.findIndex(s => s.id === currentSong.id);
    const nextIndex = currentIndex + 1;

    if (nextIndex < queue.length) {
      set({ currentSong: queue[nextIndex], isPlaying: true });
    } else {
      // Loop or stop? Let's stop for now, or loop back to start
      set({ currentSong: queue[0], isPlaying: true });
    }
  },

  playPrev: () => {
    const { queue, currentSong } = get();
    if (!currentSong || queue.length === 0) return;

    const currentIndex = queue.findIndex(s => s.id === currentSong.id);
    const prevIndex = currentIndex - 1;

    if (prevIndex >= 0) {
      set({ currentSong: queue[prevIndex], isPlaying: true });
    } else {
      // Go to last song? Or stay at first.
      set({ currentSong: queue[0], isPlaying: true });
    }
  },

  setVolume: (vol) => set({ volume: vol }),
}));
