import { NextRequest, NextResponse } from "next/server";
import { searchSongs, getSongUrl, getLyrics, getSongDetail } from "@/lib/netease";

export async function GET(request: NextRequest) {
  const action = request.nextUrl.searchParams.get("action");
  const keyword = request.nextUrl.searchParams.get("keyword");
  const id = request.nextUrl.searchParams.get("id");

  try {
    switch (action) {
      case "search": {
        if (!keyword) {
          return NextResponse.json(
            { error: "keyword required" },
            { status: 400 }
          );
        }
        const songs = await searchSongs(keyword);
        return NextResponse.json({ songs });
      }

      case "url": {
        if (!id) {
          return NextResponse.json({ error: "id required" }, { status: 400 });
        }
        const url = await getSongUrl(Number(id));
        return NextResponse.json({ url });
      }

      case "lyric": {
        if (!id) {
          return NextResponse.json({ error: "id required" }, { status: 400 });
        }
        const lyrics = await getLyrics(Number(id));
        return NextResponse.json({ lyrics });
      }

      case "detail": {
        if (!id) {
          return NextResponse.json({ error: "id required" }, { status: 400 });
        }
        const song = await getSongDetail(Number(id));
        return NextResponse.json({ song });
      }

      default:
        return NextResponse.json(
          { error: "action must be: search, url, lyric, detail" },
          { status: 400 }
        );
    }
  } catch {
    return NextResponse.json({ error: "netease api error" }, { status: 500 });
  }
}
