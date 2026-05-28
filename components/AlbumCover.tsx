"use client";

import { useRadioStore } from "@/stores/useRadioStore";
import Image from "next/image";

export default function AlbumCover() {
  const { currentSong, isPlaying } = useRadioStore();

  if (!currentSong) return null;

  return (
    <div className="relative inline-block">
      {/* Tape strips */}
      <div
        className="tape w-16 h-5 -top-2 left-1/2 -translate-x-1/2 z-10"
        style={{ transform: "rotate(-2deg) translateX(-50%)" }}
      />
      <div
        className="tape w-12 h-5 -bottom-2 left-1/4 z-10"
        style={{ transform: "rotate(1.5deg)" }}
      />

      {/* Album cover with sketchy border */}
      <div className="sketchy-box p-3 w-[250px] h-[250px] sm:w-[300px] sm:h-[300px] relative overflow-hidden">
        <Image
          src={currentSong.coverUrl}
          alt={`${currentSong.album} 专辑封面`}
          fill
          className="object-cover"
          unoptimized
        />

        {/* Vinyl record spin overlay */}
        <div
          className={`absolute inset-4 rounded-full bg-black/20 flex items-center justify-center ${
            isPlaying ? "spin" : "spin paused"
          }`}
        >
          <div className="w-10 h-10 rounded-full bg-paper border-2 border-ink/30 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-ink" />
          </div>
        </div>
      </div>

      {/* Handwritten caption */}
      <p className="mt-2 text-center font-sketchy text-sm text-ink-light transform rotate-[-1deg]">
        ~ {currentSong.artist} ~
      </p>
    </div>
  );
}
