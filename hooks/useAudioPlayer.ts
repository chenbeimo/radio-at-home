"use client";

import { useEffect, useRef, useCallback } from "react";
import { Howl } from "howler";
import { useRadioStore } from "@/stores/useRadioStore";

export function useAudioPlayer() {
  const howlRef = useRef<Howl | null>(null);
  const rafRef = useRef<number>(0);
  const {
    currentSong,
    isPlaying,
    volume,
    setCurrentTime,
    setDuration,
    setIsPlaying,
    nextSong,
  } = useRadioStore();

  const updateTime = useCallback(() => {
    if (!howlRef.current) return;
    const seek = howlRef.current.seek() as number;
    setCurrentTime(seek);
    rafRef.current = requestAnimationFrame(updateTime);
  }, [setCurrentTime]);

  useEffect(() => {
    if (!currentSong?.audioUrl) return;

    if (howlRef.current) {
      howlRef.current.unload();
    }

    const howl = new Howl({
      src: [currentSong.audioUrl],
      html5: true,
      volume: volume,
      onload: () => {
        setDuration(howl.duration());
      },
      onplay: () => {
        setIsPlaying(true);
        rafRef.current = requestAnimationFrame(updateTime);
      },
      onpause: () => {
        setIsPlaying(false);
        cancelAnimationFrame(rafRef.current);
      },
      onstop: () => {
        setIsPlaying(false);
        cancelAnimationFrame(rafRef.current);
      },
      onend: () => {
        cancelAnimationFrame(rafRef.current);
        // Defer to avoid unload() during the same Howl event tick
        requestAnimationFrame(() => nextSong());
      },
    });

    howlRef.current = howl;

    // Auto-play when switching songs during playback (e.g. song ended → next)
    if (isPlaying) {
      howl.play();
    }

    return () => {
      cancelAnimationFrame(rafRef.current);
      howl.unload();
    };
  }, [currentSong?.id]);

  useEffect(() => {
    if (!howlRef.current) return;
    howlRef.current.volume(volume);
  }, [volume]);

  useEffect(() => {
    if (!howlRef.current) return;
    if (isPlaying && !howlRef.current.playing()) {
      howlRef.current.play();
    } else if (!isPlaying && howlRef.current.playing()) {
      howlRef.current.pause();
    }
  }, [isPlaying]);

  const play = useCallback(() => {
    if (howlRef.current && !howlRef.current.playing()) {
      howlRef.current.play();
    }
  }, []);

  const pause = useCallback(() => {
    if (howlRef.current && howlRef.current.playing()) {
      howlRef.current.pause();
    }
  }, []);

  const seek = useCallback((time: number) => {
    if (howlRef.current) {
      howlRef.current.seek(time);
      setCurrentTime(time);
    }
  }, [setCurrentTime]);

  return { play, pause, seek };
}
