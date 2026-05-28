"use client";

import { useRadioStore } from "@/stores/useRadioStore";

export default function AutoDjToast() {
  const { autoDjToast, isAutoDjFetching } = useRadioStore();

  if (!autoDjToast) return null;

  return (
    <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-top-4 duration-500">
      <div className="sketchy-box !p-3 !px-5 flex items-center gap-2 shadow-lg">
        {isAutoDjFetching ? (
          <span className="inline-flex gap-0.5">
            <span className="typing-dot w-1.5 h-1.5 rounded-full bg-accent inline-block" />
            <span className="typing-dot w-1.5 h-1.5 rounded-full bg-accent inline-block" />
            <span className="typing-dot w-1.5 h-1.5 rounded-full bg-accent inline-block" />
          </span>
        ) : (
          <span>✅</span>
        )}
        <span className="font-sketchy text-sm text-ink">{autoDjToast}</span>
      </div>
    </div>
  );
}
