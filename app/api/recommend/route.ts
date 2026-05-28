import { NextResponse } from "next/server";

const MOCK_RECOMMENDATIONS = [
  {
    id: "1",
    name: "OAOA (現在就是永遠)",
    artist: "五月天",
    album: "第二人生",
    coverUrl: "https://picsum.photos/seed/mayday/600/600",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    mood: "热血",
    tags: ["摇滚", "青春", "励志"],
    reason:
      "当五月天的吉他声响起，仿佛整个夏天都在你耳边炸开。这首 OAOA，送给所有不想长大的你。",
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
    reason:
      "后来的我们，都学会了笑着说再见。但音乐响起的时候，那些画面还是很清晰。",
  },
];

export async function GET() {
  try {
    const apiKey = process.env.DEEPSEEK_API_KEY;

    if (!apiKey) {
      return NextResponse.json({
        songs: MOCK_RECOMMENDATIONS,
        message: "今晚的星空特别亮，DJ 为你准备了两首暖场曲。来，戴上耳机吧 ✨",
        mood: "治愈",
      });
    }

    const response = await fetch(
      "https://api.deepseek.com/v1/chat/completions",
      {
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
              content: `你是一位深夜电台 DJ。请为听众推荐 3 首歌曲。
返回 JSON 格式：{"message": "开场文案（60字以内，温暖治愈）", "mood": "情绪标签", "songs": [{"name": "歌名", "artist": "歌手", "reason": "推荐理由（30字以内）", "mood": "情绪", "tags": ["标签1", "标签2"]}]}
优先推荐华语独立音乐和经典曲目。`,
            },
          ],
          temperature: 0.9,
          max_tokens: 800,
        }),
      }
    );

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "";

    try {
      const parsed = JSON.parse(content);
      return NextResponse.json({
        ...parsed,
        songs: (parsed.songs || []).map((s: any, i: number) => ({
          id: `rec-${Date.now()}-${i}`,
          name: s.name,
          artist: s.artist,
          album: "",
          coverUrl: `https://picsum.photos/seed/${encodeURIComponent(s.name)}/600/600`,
          audioUrl: "",
          mood: s.mood || "",
          tags: s.tags || [],
          reason: s.reason || "",
        })),
      });
    } catch {
      return NextResponse.json({
        songs: MOCK_RECOMMENDATIONS,
        message: content,
        mood: "治愈",
      });
    }
  } catch {
    return NextResponse.json({
      songs: MOCK_RECOMMENDATIONS,
      message: "今晚的星空特别亮，DJ 为你准备了两首暖场曲。来，戴上耳机吧 ✨",
      mood: "治愈",
    });
  }
}
