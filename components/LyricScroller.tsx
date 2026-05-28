"use client";

import { useRadioStore } from "@/stores/useRadioStore";
import { useRef, useEffect, useMemo } from "react";

export default function LyricScroller() {
  const { currentSong, currentTime } = useRadioStore();
  const containerRef = useRef<HTMLDivElement>(null);

  const currentLineIndex = useMemo(() => {
    if (!currentSong?.lyrics) return -1;
    let idx = -1;
    for (let i = 0; i < currentSong.lyrics.length; i++) {
      if (currentTime >= currentSong.lyrics[i].time) {
        idx = i;
      } else {
        break;
      }
    }
    return idx;
  }, [currentSong, currentTime]);

  useEffect(() => {
    if (containerRef.current) {
      const activeLine = containerRef.current.querySelector(
        `[data-line-index="${currentLineIndex}"]`
      ) as HTMLElement;
      if (activeLine) {
        activeLine.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
    }
  }, [currentLineIndex]);

  if (!currentSong?.lyrics?.length) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="font-sketchy text-ink-faded text-lg">
          暂无歌词 ~
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="lyric-scroll h-full overflow-y-auto py-8 px-2 space-y-4"
    >
      {currentSong.lyrics.map((line, index) => {
        const isCurrent = index === currentLineIndex;
        const isPast = index < currentLineIndex;

        return (
          <p
            key={index}
            data-line-index={index}
            className={`lyric-line font-sketchy text-center transition-all duration-500 ease-in-out ${
              isCurrent
                ? "text-ink text-2xl font-bold scale-105"
                : isPast
                  ? "text-ink-faded text-base"
                  : "text-ink-faded/50 text-base"
            }`}
          >
            {line.text}
          </p>
        );
      })}
    </div>
  );
}
