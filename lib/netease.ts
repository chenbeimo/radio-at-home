import type { Song, LyricLine } from "@/types";

const NETEASE_API = process.env.NETEASE_API_URL || "http://127.0.0.1:13000";

export interface NeteaseSearchResult {
  id: number;
  name: string;
  artists: string[];
  album: string;
  coverUrl: string;
  duration: number;
}

async function fetchNetease(path: string): Promise<any> {
  const url = `${NETEASE_API}${path}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`NetEase API error: ${res.status}`);
  const data = await res.json();
  return data;
}

export async function searchSongs(
  keywords: string,
  limit = 5
): Promise<NeteaseSearchResult[]> {
  try {
    const data = await fetchNetease(
      `/cloudsearch?keywords=${encodeURIComponent(keywords)}&type=1&limit=${limit}`
    );
    const songs = data.result?.songs || [];
    return songs.map((s: any) => ({
      id: s.id,
      name: s.name,
      artists: s.ar?.map((a: any) => a.name) || [],
      album: s.al?.name || "",
      coverUrl: s.al?.picUrl || "",
      duration: s.dt || 0,
    }));
  } catch {
    return [];
  }
}

export async function getSongUrl(id: number): Promise<string> {
  try {
    const data = await fetchNetease(
      `/song/url/v1?id=${id}&level=standard`
    );
    const item = data.data?.[0];
    return item?.url || "";
  } catch {
    return "";
  }
}

export async function getSongDetail(
  id: number
): Promise<NeteaseSearchResult | null> {
  try {
    const data = await fetchNetease(`/song/detail?ids=${id}`);
    const song = data.songs?.[0];
    if (!song) return null;
    return {
      id: song.id,
      name: song.name,
      artists: song.ar?.map((a: any) => a.name) || [],
      album: song.al?.name || "",
      coverUrl: song.al?.picUrl || "",
      duration: song.dt || 0,
    };
  } catch {
    return null;
  }
}

function parseLrc(lrcText: string): LyricLine[] {
  const lines: LyricLine[] = [];
  const regex = /\[(\d{2}):(\d{2})(?:[.:](\d{2,3}))?\](.*)/g;
  let match;

  while ((match = regex.exec(lrcText)) !== null) {
    const min = parseInt(match[1]);
    const sec = parseInt(match[2]);
    let ms = match[3] ? parseInt(match[3]) : 0;
    if (ms < 100) ms = ms * 10;
    const time = min * 60 + sec + ms / 1000;
    const text = match[4].trim();
    if (text) {
      lines.push({ time, text });
    }
  }

  return lines;
}

export async function getLyrics(id: number): Promise<LyricLine[]> {
  try {
    const data = await fetchNetease(`/lyric?id=${id}`);
    const lrcText = data.lrc?.lyric || "";
    return parseLrc(lrcText);
  } catch {
    return [];
  }
}

export function neteaseSongToAppSong(
  n: NeteaseSearchResult,
  audioUrl?: string,
  lyrics?: LyricLine[],
  extra?: Partial<Song>
): Song {
  return {
    id: String(n.id),
    name: n.name,
    artist: n.artists.join("/"),
    album: n.album,
    coverUrl: n.coverUrl,
    audioUrl: audioUrl || "",
    lyrics: lyrics || [],
    ...extra,
  };
}
