"use client";

import { useRadioStore } from "@/stores/useRadioStore";
import { useState } from "react";

export default function Controls() {
  const {
    isPlaying,
    currentTime,
    duration,
    volume,
    currentSong,
    likedSongs,
    brokenSongs,
    togglePlay,
    setVolume,
    toggleLike,
    toggleBroken,
    nextSong,
    prevSong,
  } = useRadioStore();

  const [likeAnim, setLikeAnim] = useState(false);
  const [brokenAnim, setBrokenAnim] = useState(false);

  if (!currentSong) return null;

  const isLiked = likedSongs.includes(currentSong.id);
  const isBroken = brokenSongs.includes(currentSong.id);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  const formatTime = (t: number) => {
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const handleLike = () => {
    toggleLike(currentSong.id);
    setLikeAnim(true);
    setTimeout(() => setLikeAnim(false), 400);
  };

  const handleBroken = () => {
    toggleBroken(currentSong.id);
    setBrokenAnim(true);
    setTimeout(() => setBrokenAnim(false), 400);
  };

  return (
    <div className="w-full space-y-3">
      {/* Progress bar */}
      <div className="flex items-center gap-3">
        <span className="font-sketchy text-xs text-ink-light w-10 text-right">
          {formatTime(currentTime)}
        </span>
        <div className="flex-1 h-2 sketchy-box !p-0 !rounded-full cursor-pointer relative overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 bg-accent rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="font-sketchy text-xs text-ink-light w-10">
          {formatTime(duration)}
        </span>
      </div>

      {/* Control buttons */}
      <div className="flex items-center justify-center gap-4">
        {/* Previous */}
        <button
          onClick={prevSong}
          className="sketchy-btn w-10 h-10 flex items-center justify-center text-lg"
          aria-label="上一首"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="19 20 9 12 19 4 19 20" />
            <line x1="5" y1="19" x2="5" y2="5" />
          </svg>
        </button>

        {/* Play/Pause */}
        <button
          onClick={togglePlay}
          className="sketchy-btn w-14 h-14 flex items-center justify-center text-2xl"
          aria-label={isPlaying ? "暂停" : "播放"}
        >
          {isPlaying ? (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1">
              <rect x="5" y="4" width="5" height="16" rx="1" />
              <rect x="14" y="4" width="5" height="16" rx="1" />
            </svg>
          ) : (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1">
              <polygon points="5,3 19,12 5,21" />
            </svg>
          )}
        </button>

        {/* Next */}
        <button
          onClick={nextSong}
          className="sketchy-btn w-10 h-10 flex items-center justify-center text-lg"
          aria-label="下一首"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="5 4 15 12 5 20 5 4" />
            <line x1="19" y1="5" x2="19" y2="19" />
          </svg>
        </button>

        {/* Like / Heart button */}
        <button
          onClick={handleLike}
          className={`sketchy-btn w-10 h-10 flex items-center justify-center text-lg ${
            isLiked ? "border-accent bg-accent/10" : ""
          }`}
          aria-label="喜欢"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill={isLiked ? "#c75b4a" : "none"}
            stroke={isLiked ? "#c75b4a" : "currentColor"}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={likeAnim ? "heart-beat" : ""}
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>

        {/* Broken heart button */}
        <button
          onClick={handleBroken}
          className={`sketchy-btn w-10 h-10 flex items-center justify-center text-lg ${
            isBroken ? "border-ink-faded bg-ink-faded/10" : ""
          }`}
          aria-label="心碎"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill={isBroken ? "#7a6a52" : "none"}
            stroke={isBroken ? "#7a6a52" : "currentColor"}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={brokenAnim ? "heart-beat" : ""}
          >
            <path d="M12 5.5V19.5M4 2.5C4 2.5 8 6.5 12 12.5M20 2.5C20 2.5 16 6.5 12 12.5M12 12.5L19.5 20M12 12.5L4.5 20" />
          </svg>
        </button>

        {/* Volume control */}
        <div className="hidden sm:flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-ink-light">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
          </svg>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-20 h-1 accent-accent cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}
