"use client";

import { useRadioStore } from "@/stores/useRadioStore";
import SketchyCard from "./SketchyCard";

export default function RadioMessage() {
  const { djMessages, currentSong, isPlaying } = useRadioStore();

  const currentDJMessage =
    djMessages.length > 0 ? djMessages[djMessages.length - 1] : null;

  return (
    <div className="space-y-3">
      {/* Current mood tag */}
      {currentSong?.mood && (
        <div className="flex items-center gap-2">
          <span className="font-sketchy text-xs text-ink-faded">
            当前情绪
          </span>
          <span className="sketchy-btn !text-xs !px-3 !py-0.5 inline-block cursor-default">
            {isPlaying ? "🎵 " : "💤 "}
            {currentSong.mood}
          </span>
          {currentSong.tags?.map((tag) => (
            <span
              key={tag}
              className="text-xs text-ink-faded/60 font-sketchy"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* DJ message card */}
      {currentDJMessage && (
        <SketchyCard className="!p-3 sm:!p-4">
          <div className="flex items-start gap-2">
            <span className="text-lg mt-0.5 shrink-0">
              {currentDJMessage.role === "dj" ? "🎙️" : "💬"}
            </span>
            <p className="font-sketchy text-sm sm:text-base text-ink leading-relaxed">
              {currentDJMessage.content}
            </p>
          </div>
        </SketchyCard>
      )}
    </div>
  );
}
