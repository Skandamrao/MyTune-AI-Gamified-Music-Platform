import { create } from 'zustand';

const useStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('user')) || null,
  token: localStorage.getItem('token') || null,
  currentSong: null,
  isPlaying: false,
  playlist: [],
  currentIndex: -1,
  
  // Gamification State
  xp: Number(localStorage.getItem('user_xp')) || 0,
  level: Math.floor((Number(localStorage.getItem('user_xp')) || 0) / 100) + 1,
  notifications: [],

  addXP: (amount) => set((state) => {
    const newXP = state.xp + amount;
    const newLevel = Math.floor(newXP / 100) + 1;
    const leveledUp = newLevel > state.level;
    
    localStorage.setItem('user_xp', newXP);
    
    const newNotification = leveledUp ? {
      id: Date.now(),
      type: 'level_up',
      message: `Level Up! You're now Level ${newLevel}!`,
      level: newLevel
    } : null;

    return { 
      xp: newXP, 
      level: newLevel,
      notifications: newNotification ? [...state.notifications, newNotification] : state.notifications
    };
  }),

  removeNotification: (id) => set((state) => ({
    notifications: state.notifications.filter(n => n.id !== id)
  })),

  setUser: (user, token) => {
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('token', token);
    set({ user, token });
  },

  logout: () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    set({ user: null, token: null });
  },

  setCurrentSong: (song) => set({ currentSong: song, isPlaying: true }),
  
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  
  setPlaylist: (playlist) => set({ playlist }),
  
  nextSong: () => set((state) => {
    if (state.playlist.length === 0) return state;
    const nextIndex = (state.currentIndex + 1) % state.playlist.length;
    return { 
      currentSong: state.playlist[nextIndex], 
      currentIndex: nextIndex,
      isPlaying: true
    };
  }),

  prevSong: () => set((state) => {
    if (state.playlist.length === 0) return state;
    const prevIndex = (state.currentIndex - 1 + state.playlist.length) % state.playlist.length;
    return { 
      currentSong: state.playlist[prevIndex], 
      currentIndex: prevIndex,
      isPlaying: true
    };
  }),

  playSongFromList: (song, index) => set({ 
    currentSong: song, 
    currentIndex: index, 
    isPlaying: true 
  }),
}));

export default useStore;
