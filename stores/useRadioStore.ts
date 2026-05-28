import { create } from "zustand";
import type { Song, DJMessage } from "@/types";

const mockSongs: Song[] = [
  {
    id: "1",
    name: "OAOA (現在就是永遠)",
    artist: "五月天",
    album: "第二人生",
    coverUrl: "https://picsum.photos/seed/mayday/600/600",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    mood: "热血",
    tags: ["摇滚", "青春", "励志"],
    lyrics: [
      { time: 0, text: "OAOA 現在就是永遠" },
      { time: 5, text: "讓每一刻都變成永遠" },
      { time: 10, text: "OAOA 現在就是永遠" },
      { time: 15, text: "讓我們一起離開地球表面" },
      { time: 20, text: "就等你的一個點頭" },
      { time: 25, text: "就在這一分鐘" },
      { time: 30, text: "我們一起做過的夢" },
      { time: 35, text: "都會成為我們的傳說" },
      { time: 40, text: "OAOA 現在就是永遠" },
      { time: 45, text: "讓每一刻都變成永遠" },
    ],
  },
  {
    id: "2",
    name: "後來的我們",
    artist: "五月天",
    album: "自傳",
    coverUrl: "https://picsum.photos/seed/laterus/600/600",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    mood: "治愈",
    tags: ["抒情", "回忆", "青春"],
    lyrics: [
      { time: 0, text: "後來的我們" },
      { time: 5, text: "你還記得嗎" },
      { time: 10, text: "那個夏天的午後" },
      { time: 15, text: "我們曾一起走過" },
      { time: 20, text: "後來的我們" },
      { time: 25, text: "有沒有讓自己快樂" },
      { time: 30, text: "那些曾讓你哭的事情" },
      { time: 35, text: "現在能笑著說出來了" },
    ],
  },
  {
    id: "3",
    name: "忽然之間",
    artist: "莫文蔚",
    album: "就是莫文蔚",
    coverUrl: "https://picsum.photos/seed/suddenly/600/600",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    mood: "治愈",
    tags: ["抒情", "温暖", "回忆"],
    lyrics: [
      { time: 0, text: "忽然之間" },
      { time: 5, text: "天昏地暗" },
      { time: 10, text: "世界可以忽然什麼都沒有" },
      { time: 15, text: "我想起了你" },
      { time: 20, text: "再想到自己" },
      { time: 25, text: "我為什麼總在非常脆弱的時候" },
      { time: 30, text: "懷念你" },
    ],
  },
];

interface RadioStore {
  currentSong: Song | null;
  playlist: Song[];
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  likedSongs: string[];
  brokenSongs: string[];
  djMessages: DJMessage[];
  isAutoDjFetching: boolean;
  autoDjToast: string | null;
  currentMood: string;

  setCurrentSong: (song: Song) => void;
  togglePlay: () => void;
  setIsPlaying: (playing: boolean) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setVolume: (volume: number) => void;
  toggleLike: (songId: string) => void;
  toggleBroken: (songId: string) => void;
  addDJMessage: (msg: DJMessage) => void;
  nextSong: () => void;
  prevSong: () => void;
  setPlaylist: (songs: Song[]) => void;
  loadApiSongs: (songs: Song[]) => void;
  appendToPlaylist: (songs: Song[]) => void;
  setAutoDjFetching: (fetching: boolean) => void;
  showAutoDjToast: (message: string) => void;
  dismissAutoDjToast: () => void;
  setCurrentMood: (mood: string) => void;
}

export const useRadioStore = create<RadioStore>((set, get) => ({
  currentSong: mockSongs[0],
  playlist: mockSongs,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 0.8,
  likedSongs: [],
  brokenSongs: [],
  djMessages: [
    {
      role: "dj",
      content:
        "嘿，歡迎來到 Radio@Home！我是你的深夜電台 DJ。今天為你帶來五月天的經典曲目，讓我們一起離開地球表面吧！",
      songs: [mockSongs[0]],
    },
  ],
  isAutoDjFetching: false,
  autoDjToast: null,
  currentMood: "治愈",

  setCurrentSong: (song) => set({ currentSong: song, currentTime: 0 }),
  togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),
  setIsPlaying: (playing) => set({ isPlaying: playing }),
  setCurrentTime: (time) => set({ currentTime: time }),
  setDuration: (duration) => set({ duration }),
  setVolume: (volume) => set({ volume }),

  toggleLike: (songId) =>
    set((s) => ({
      likedSongs: s.likedSongs.includes(songId)
        ? s.likedSongs.filter((id) => id !== songId)
        : [...s.likedSongs, songId],
    })),

  toggleBroken: (songId) =>
    set((s) => ({
      brokenSongs: s.brokenSongs.includes(songId)
        ? s.brokenSongs.filter((id) => id !== songId)
        : [...s.brokenSongs, songId],
    })),

  addDJMessage: (msg) =>
    set((s) => ({ djMessages: [...s.djMessages, msg] })),

  nextSong: () => {
    const { playlist, currentSong } = get();
    if (!currentSong) return;
    const idx = playlist.findIndex((s) => s.id === currentSong.id);
    const isLast = idx >= playlist.length - 1;
    const next = playlist[(idx + 1) % playlist.length];
    set({ currentSong: next, currentTime: 0, isPlaying: true });

    // If this is the last song, trigger auto-DJ for the next round
    if (isLast && !get().isAutoDjFetching) {
      set({
        isAutoDjFetching: true,
        autoDjToast:
          "🎲 推薦列表播完啦，DJ 正在從曲庫裡隨機抽歌...",
      });
    }
  },

  prevSong: () => {
    const { playlist, currentSong } = get();
    if (!currentSong) return;
    const idx = playlist.findIndex((s) => s.id === currentSong.id);
    const prev = playlist[(idx - 1 + playlist.length) % playlist.length];
    set({ currentSong: prev, currentTime: 0, isPlaying: true });
  },

  setPlaylist: (songs) => set({ playlist: songs }),

  loadApiSongs: (songs) =>
    set({
      playlist: songs,
      currentSong: songs[0] || get().currentSong,
      currentTime: 0,
      isPlaying: false,
      currentMood: songs[0]?.mood || get().currentMood,
    }),

  appendToPlaylist: (songs) =>
    set((s) => ({
      playlist: [...s.playlist, ...songs],
    })),

  setAutoDjFetching: (fetching) => set({ isAutoDjFetching: fetching }),
  showAutoDjToast: (message) => set({ autoDjToast: message }),
  dismissAutoDjToast: () => set({ autoDjToast: null }),
  setCurrentMood: (mood) => set({ currentMood: mood }),
}));
