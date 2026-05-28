"use client";

import { useState, FormEvent } from "react";
import { useRadioStore } from "@/stores/useRadioStore";

const quickPrompts = ["深夜emo", "元气满满", "安静看书", "路上狂奔"];

export default function ChatInput() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const { addDJMessage, currentSong, loadApiSongs } = useRadioStore();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    setInput("");
    setLoading(true);

    addDJMessage({ role: "user", content: text });

    try {
      const res = await fetch("/api/dj-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, currentSong }),
      });

      const data = await res.json();

      addDJMessage({
        role: "dj",
        content: data.message,
        songs: data.songs,
      });

      if (data.songs?.length > 0) {
        loadApiSongs(data.songs);
      }
    } catch {
      addDJMessage({
        role: "dj",
        content:
          "哎呀，信号不太好呢...不过没关系，音乐还在继续 🎶",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full space-y-2 safe-bottom">
      {/* Quick prompts */}
      <div className="flex flex-wrap gap-2 justify-center">
        {quickPrompts.map((prompt) => (
          <button
            key={prompt}
            onClick={() => setInput(prompt)}
            className="sketchy-btn text-xs px-3 py-1"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input form */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="flex-1 sketchy-box !p-0 !rounded-full overflow-hidden">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="想听点什么？告诉 DJ 吧..."
            className="w-full h-full px-4 py-2.5 bg-transparent text-ink placeholder:text-ink-faded/60 font-sketchy text-sm outline-none"
            disabled={loading}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="sketchy-btn px-4 py-2 text-sm shrink-0 disabled:opacity-50"
        >
          {loading ? (
            <span className="flex gap-1">
              <span className="typing-dot">.</span>
              <span className="typing-dot">.</span>
              <span className="typing-dot">.</span>
            </span>
          ) : (
            "发送 🎵"
          )}
        </button>
      </form>
    </div>
  );
}
