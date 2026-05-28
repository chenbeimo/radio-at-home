import { NextRequest, NextResponse } from "next/server";
import {
  searchSongs,
  getSongUrl,
  getLyrics,
  neteaseSongToAppSong,
} from "@/lib/netease";

const MOOD_SEEDS: Record<string, string[]> = {
  热血: [
    "五月天 倔强", "五月天 恋爱ing", "张杰 最美的太阳",
    "GALA 追梦赤子心", "逃跑计划 夜空中最亮的星", "五月天 伤心的人别听慢歌",
    "南征北战 我的天空", "朴树 生如夏花",
  ],
  治愈: [
    "陈奕迅 好久不见", "莫文蔚 慢慢喜欢你", "毛不易 消愁",
    "房东的猫 云烟成雨", "田馥甄 小幸运", "毛不易 一荤一素",
    "李荣浩 年少有为", "陈奕迅 陪你度过漫长岁月",
  ],
  浪漫: [
    "周杰伦 告白气球", "林俊杰 修炼爱情", "邓紫棋 光年之外",
    "周深 大鱼", "蔡健雅 红色高跟鞋", "林俊杰 她说",
    "周杰伦 晴天", "陶喆 就是爱你",
  ],
  安静: [
    "赵雷 成都", "李健 贝加尔湖畔", "毛不易 像我这样的人",
    "朴树 平凡之路", "陈粒 奇妙能力歌", "赵雷 理想",
    "宋冬野 董小姐", "马頔 南山南",
  ],
};

// Normalize traditional Chinese to simplified
const MOOD_ALIASES: Record<string, string> = {
  熱血: "热血",
  安靜: "安静",
  治愈: "治愈",
  浪漫: "浪漫",
};

function resolveMood(mood: string): string {
  return MOOD_ALIASES[mood] || mood;
}

function pickRandomN<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n);
}

function dedupeByKey<T>(arr: T[], keyFn: (item: T) => string): T[] {
  const seen = new Set<string>();
  return arr.filter((item) => {
    const k = keyFn(item);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export async function GET(request: NextRequest) {
  const rawMood = request.nextUrl.searchParams.get("mood") || "治愈";
  const mood = resolveMood(rawMood);
  const exclude = request.nextUrl.searchParams.get("exclude") || "";

  try {
    // Get seed queries for the mood, fallback to all
    const seedQueries = MOOD_SEEDS[mood] || Object.values(MOOD_SEEDS).flat();
    // Pick 3 unique random queries
    const queries = pickRandomN(seedQueries, 3);

    // Search all in parallel
    const searchResults = await Promise.all(
      queries.map((q) => searchSongs(q, 1))
    );

    const excludeIds = exclude.split(",").filter(Boolean);
    const hits = dedupeByKey(
      searchResults
        .flat()
        .filter((s) => !excludeIds.includes(String(s.id))),
      (s) => `${s.name}-${s.artists.join(",")}`
    ).slice(0, 3);

    if (hits.length === 0) {
      return NextResponse.json({
        message: "暂时没找到更多歌曲，DJ 继续为你播放 🎶",
        songs: [],
      });
    }

    // Fetch URLs and lyrics in parallel
    const enriched = await Promise.all(
      hits.map(async (best) => {
        const [audioUrl, lyrics] = await Promise.all([
          getSongUrl(best.id),
          getLyrics(best.id),
        ]);
        return neteaseSongToAppSong(best, audioUrl, lyrics, { mood, tags: [mood] });
      })
    );

    return NextResponse.json({
      message: `為你準備了 ${enriched.length} 首${mood}風格的歌，繼續享受吧 ✨`,
      songs: enriched,
    });
  } catch {
    return NextResponse.json({
      message: "DJ 正在调音，马上回来 🎶",
      songs: [],
    });
  }
}
