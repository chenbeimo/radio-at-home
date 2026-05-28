export interface Song {
  id: string;
  name: string;
  artist: string;
  album: string;
  coverUrl: string;
  audioUrl: string;
  lyrics: LyricLine[];
  reason?: string;
  tags?: string[];
  mood?: string;
}

export interface LyricLine {
  time: number; // seconds
  text: string;
}

export interface RecommendResponse {
  songs: Song[];
  message: string;
  mood: string;
}

export interface DJMessage {
  role: "user" | "dj";
  content: string;
  songs?: Song[];
}

export interface RadioState {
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
}
