import { NextRequest, NextResponse } from "next/server";
import { searchSongs, getSongUrl, getLyrics, neteaseSongToAppSong } from "@/lib/netease";

const DEEPSEEK_API_URL = "https://api.deepseek.com/v1/chat/completions";

const DJ_GREETINGS: Record<string, string> = {
  emo: "夜深了，世界安静下来。这首歌像老朋友的手，轻轻搭在你肩上。闭上眼睛，让音乐替你把那些说不出的话都说了 🌙",
  hot: "年轻就要去冲！把音量开到最大，让地球表面都感觉到你的脚步 🔥🚀",
  quiet: "有时候最好的陪伴不是言语，是一首刚好懂你的歌。坐下来，泡杯茶，让旋律缓缓流过 📖",
  love: "有些旋律是关于某个人的。即使那人不在身边，音乐响起的时候，空气里都是思念的味道 💫",
  default: "让我想想...这首歌适合这样的夜晚。来，戴上耳机，今晚的星空是你的专属歌单 ✨",
};

function djMood(userInput: string): string {
  const t = userInput.toLowerCase();
  if (t.includes("emo") || t.includes("深夜") || t.includes("难过") || t.includes("伤心") || t.includes("孤独")) return "emo";
  if (t.includes("热血") || t.includes("狂奔") || t.includes("元气") || t.includes("燃")) return "hot";
  if (t.includes("安静") || t.includes("看书") || t.includes("放松") || t.includes("治愈")) return "quiet";
  if (t.includes("浪漫") || t.includes("爱") || t.includes("想念") || t.includes("甜")) return "love";
  return "default";
}

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json();
    const userInput = message || "";
    const mood = djMood(userInput);
    const apiKey = process.env.DEEPSEEK_API_KEY;

    let djMessage = DJ_GREETINGS[mood];
    let songNames: string[] = [];

    if (apiKey) {
      // Use DeepSeek to generate DJ message and song recommendations
      try {
        const response = await fetch(DEEPSEEK_API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "deepseek-chat",
            messages: [
              {
                role: "system",
                content: `你是深夜电台 DJ。用户说："${userInput}"
推荐 3 首华语歌曲并写一段 60 字推荐语。返回纯 JSON：
{"message": "推荐语", "songs": ["歌名 歌手", "歌名 歌手", "歌名 歌手"]}`,
              },
            ],
            temperature: 0.9,
            max_tokens: 600,
          }),
        });

        const data = await response.json();
        const content = data.choices?.[0]?.message?.content || "";
        try {
          const parsed = JSON.parse(content);
          djMessage = parsed.message || djMessage;
          songNames = parsed.songs || [];
        } catch {
          djMessage = content;
        }
      } catch {
        // DeepSeek failed, fall through to NetEase search only
      }
    }

    // If no song names from DeepSeek, use mood-based default searches
    if (songNames.length === 0) {
      songNames = getDefaultSearches(mood, userInput);
    }

    // Search NetEase for all songs in parallel
    const searchResults = await Promise.all(
      songNames.map((name) => searchSongs(name, 3))
    );

    const topHits = searchResults
      .filter((r) => r.length > 0)
      .map((r) => r[0]);

    // Fetch URLs and lyrics in parallel for all hits
    const enriched = await Promise.all(
      topHits.map(async (best) => {
        const [audioUrl, lyrics] = await Promise.all([
          getSongUrl(best.id),
          getLyrics(best.id),
        ]);
        return neteaseSongToAppSong(best, audioUrl, lyrics, {
          mood:
            mood === "hot"
              ? "热血"
              : mood === "emo"
                ? "治愈"
                : mood === "quiet"
                  ? "治愈"
                  : "浪漫",
          tags: [mood],
        });
      })
    );

    const songs = enriched;

    // Fallback if no songs found
    if (songs.length === 0) {
      djMessage = "信号不太好...但音乐不会停。这首经典送给你 🎶";
      const fallback = await searchSongs("五月天 知足", 1);
      if (fallback.length > 0) {
        const f = fallback[0];
        const [audioUrl, lyrics] = await Promise.all([
          getSongUrl(f.id),
          getLyrics(f.id),
        ]);
        songs.push(
          neteaseSongToAppSong(f, audioUrl, lyrics, { mood: "治愈", tags: ["经典"] })
        );
      }
    }

    return NextResponse.json({
      message: djMessage,
      songs,
    });
  } catch {
    return NextResponse.json({
      message: "今晚的信号有点飘忽...不如先听听这首 🌙",
      songs: [],
    });
  }
}

function getDefaultSearches(mood: string, userInput: string): string[] {
  if (mood === "emo") return ["莫文蔚 忽然之间", "陈奕迅 好久不见", "田馥甄 小幸运"];
  if (mood === "hot") return ["五月天 OAOA", "五月天 倔强", "张杰 逆战"];
  if (mood === "quiet") return ["毛不易 消愁", "赵雷 成都", "李健 贝加尔湖畔"];
  if (mood === "love") return ["周杰伦 告白气球", "林俊杰 修炼爱情", "邓紫棋 光年之外"];
  return ["五月天 知足", "周杰伦 稻香", "林俊杰 不为谁而作的歌"];
}
