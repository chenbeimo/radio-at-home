import { NextRequest, NextResponse } from "next/server";

const MOCK_LYRICS: Record<string, Array<{ time: number; text: string }>> = {
  "1": [
    { time: 0, text: "OAOA 現在就是永遠" },
    { time: 4, text: "讓每一刻都變成永遠" },
    { time: 8, text: "OAOA 現在就是永遠" },
    { time: 12, text: "讓我們一起離開地球表面" },
    { time: 16, text: "就等你的一個點頭" },
    { time: 20, text: "就在這一分鐘" },
    { time: 24, text: "我們一起做過的夢" },
    { time: 28, text: "都會成為我們的傳說" },
    { time: 32, text: "OAOA 現在就是永遠" },
    { time: 36, text: "讓每一刻都變成永遠" },
  ],
  "2": [
    { time: 0, text: "後來的我們" },
    { time: 5, text: "你還記得嗎" },
    { time: 10, text: "那個夏天的午後" },
    { time: 15, text: "我們曾一起走過" },
    { time: 20, text: "後來的我們" },
    { time: 25, text: "有沒有讓自己快樂" },
    { time: 30, text: "那些曾讓你哭的事情" },
    { time: 35, text: "現在能笑著說出來了" },
  ],
  "3": [
    { time: 0, text: "忽然之間" },
    { time: 5, text: "天昏地暗" },
    { time: 10, text: "世界可以忽然什麼都沒有" },
    { time: 15, text: "我想起了你" },
    { time: 20, text: "再想到自己" },
    { time: 25, text: "我為什麼總在非常脆弱的時候" },
    { time: 30, text: "懷念你" },
  ],
};

export async function GET(request: NextRequest) {
  const songId = request.nextUrl.searchParams.get("songId") || "";

  const apiKey = process.env.DEEPSEEK_API_KEY;

  if (apiKey) {
    try {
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
                content: `请为歌曲 ID ${songId} 生成歌词时间轴数据，返回 JSON 格式：[{time: 秒数, text: "歌词"}]，共 10-20 行。`,
              },
            ],
            temperature: 0.7,
            max_tokens: 500,
          }),
        }
      );

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content || "";

      try {
        const parsed = JSON.parse(content);
        return NextResponse.json({ lyrics: parsed });
      } catch {
        // fall through to mock
      }
    } catch {
      // fall through to mock
    }
  }

  const lyrics = MOCK_LYRICS[songId] || MOCK_LYRICS["1"];
  return NextResponse.json({ lyrics });
}
