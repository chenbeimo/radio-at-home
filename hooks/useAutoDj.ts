"use client";

import { useEffect, useRef } from "react";
import { useRadioStore } from "@/stores/useRadioStore";

export function useAutoDj() {
  const {
    isAutoDjFetching,
    playlist,
    currentMood,
    appendToPlaylist,
    setAutoDjFetching,
    showAutoDjToast,
    dismissAutoDjToast,
  } = useRadioStore();

  const fetchingRef = useRef(false);

  useEffect(() => {
    if (!isAutoDjFetching || fetchingRef.current) return;

    fetchingRef.current = true;

    const excludeIds = playlist.map((s) => s.id).join(",");

    fetch(
      `/api/auto-dj?mood=${encodeURIComponent(currentMood)}&exclude=${excludeIds}`
    )
      .then((res) => res.json())
      .then((data) => {
        if (data.songs?.length > 0) {
          appendToPlaylist(data.songs);
          showAutoDjToast(
            `🎲 DJ 新抽了 ${data.songs.length} 首${currentMood}風格的歌，已加入播放列表 ✨`
          );
        } else {
          showAutoDjToast("🎲 曲庫轉了一圈，繼續為你播放經典歌曲 🔄");
        }
      })
      .catch(() => {
        showAutoDjToast("🎲 信號不太好，但音樂不會停 🔄");
      })
      .finally(() => {
        setAutoDjFetching(false);
        fetchingRef.current = false;

        setTimeout(() => {
          dismissAutoDjToast();
        }, 3500);
      });
  }, [isAutoDjFetching]);
}
