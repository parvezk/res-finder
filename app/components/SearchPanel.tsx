"use client";

import { useState, type FormEvent } from "react";
import type { A2uiMessage } from "@a2ui/web_core/v0_9";
import A2uiView from "./A2uiClient";

export default function SearchPanel() {
  const [query, setQuery] = useState("top 5 Korean places in Midtown Manhattan");
  const [messages, setMessages] = useState<A2uiMessage[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [note, setNote] = useState(""); // one line that says what is happening now

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setMessages([]);
    setStatus("loading");
    setNote("Asking Claude…");
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      if (!res.ok || !res.body) throw new Error(`Request failed: ${res.status}`);

      // Read the stream, and hand over each complete line as one A2UI message.
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      const flush = (line: string) => {
        const text = line.trim();
        if (!text.startsWith("{")) return;
        try {
          const message = JSON.parse(text) as A2uiMessage | { status: string };
          // A status line updates the note. Anything else is an A2UI message for the view.
          if ("status" in message) setNote(message.status);
          else setMessages((prev) => [...prev, message]);
        } catch {
          console.warn("Skipped a line that isn't JSON", text);
        }
      };
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        lines.forEach(flush);
      }
      flush(buffer);
      setStatus("idle");
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
    setNote("");
  }

  return (
    <section className="flex flex-col gap-6">
      <form onSubmit={onSubmit} className="flex gap-2">
        <input
          id="query"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 rounded border px-3 py-2"
          placeholder="What are you hungry for?"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
        >
          {status === "loading" ? "Searching…" : "Search"}
        </button>
      </form>
      {status === "error" && (
        <p className="text-red-600">Something went wrong. Check the terminal.</p>
      )}
      {note && (
        <p className="flex items-center gap-2 text-sm text-gray-600">
          <span className="h-3 w-3 animate-spin rounded-full border-2 border-gray-400 border-t-transparent" />
          {note}
        </p>
      )}
      <A2uiView messages={messages} />
    </section>
  );
}
