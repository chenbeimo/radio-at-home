"use client";

import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { useAutoDj } from "@/hooks/useAutoDj";
import SketchyCard from "@/components/SketchyCard";
import AlbumCover from "@/components/AlbumCover";
import LyricScroller from "@/components/LyricScroller";
import Controls from "@/components/Controls";
import RadioMessage from "@/components/RadioMessage";
import ChatInput from "@/components/ChatInput";
import AutoDjToast from "@/components/AutoDjToast";
import { useRadioStore } from "@/stores/useRadioStore";

export default function Home() {
  useAudioPlayer();
  useAutoDj();
  const { currentSong } = useRadioStore();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="px-4 sm:px-8 py-4 sm:py-6">
        <div className="max-w-5xl mx-auto">
          <h1 className="font-sketchy text-3xl sm:text-4xl text-center text-ink transform -rotate-1">
            <span className="inline-block hover:rotate-1 transition-transform">
              📻 Radio@Home
            </span>
          </h1>
          <p className="text-center font-sketchy text-sm text-ink-faded mt-1 transform rotate-1">
            你深夜的音樂避難所
          </p>
        </div>
      </header>

      {/* Auto-DJ toast notification */}
      <AutoDjToast />

      {/* Main content — responsive two-column / stacked */}
      <main className="flex-1 px-4 sm:px-8 pb-6">
        <div className="max-w-5xl mx-auto">
          {/* Desktop: side by side. Mobile: stacked */}
          <div className="flex flex-col lg:flex-row gap-6 lg:gap-10">
            {/* Left column: Album cover */}
            <aside className="flex-shrink-0 flex flex-col items-center lg:sticky lg:top-6 lg:self-start">
              <AlbumCover />

              {/* Song info - desktop only */}
              {currentSong && (
                <div className="hidden lg:block mt-4 text-center space-y-1">
                  <h2 className="font-sketchy text-xl text-ink">
                    {currentSong.name}
                  </h2>
                  <p className="font-sketchy text-sm text-ink-light">
                    {currentSong.artist} · {currentSong.album}
                  </p>
                </div>
              )}
            </aside>

            {/* Right column: Lyrics + Controls + Message + Chat */}
            <div className="flex-1 flex flex-col gap-4 min-w-0">
              {/* Song info - mobile only */}
              {currentSong && (
                <div className="lg:hidden text-center space-y-1">
                  <h2 className="font-sketchy text-2xl text-ink">
                    {currentSong.name}
                  </h2>
                  <p className="font-sketchy text-sm text-ink-light">
                    {currentSong.artist} · {currentSong.album}
                  </p>
                </div>
              )}

              {/* Lyrics card */}
              <SketchyCard className="flex-1 h-[280px] sm:h-[360px] lg:h-[400px] !p-0 overflow-hidden">
                <LyricScroller />
              </SketchyCard>

              {/* Controls card */}
              <SketchyCard>
                <Controls />
              </SketchyCard>

              {/* DJ message */}
              <RadioMessage />

              {/* Chat input */}
              <div className="mt-2">
                <ChatInput />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-4 font-sketchy text-xs text-ink-faded/60">
        made with 🎵 and 💛 · Radio@Home
      </footer>
    </div>
  );
}
