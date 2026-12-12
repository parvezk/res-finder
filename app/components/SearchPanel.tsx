"use client";

import { useState, type FormEvent } from "react";
import type { A2uiMessage } from "@a2ui/web_core/v0_9";
import A2uiView from "./A2uiClient";

// Example prompts. Each one tends to make Claude pick a different layout from the catalog.
const EXAMPLES = [
  { layout: "Hero pick", prompt: "One great Korean place for a date in Midtown Manhattan" },
  { layout: "Card list", prompt: "Top 5 Italian places in Midtown Manhattan" },
  { layout: "Compare table", prompt: "Compare Korean lunch spots in Midtown Manhattan" },
  { layout: "Photo mosaic", prompt: "Show me festive-looking places for a friend's birthday on the Upper West Side" },
  { layout: "Order guide", prompt: "What should I order at the best Thai places in Hell's Kitchen?" },
];

export default function SearchPanel() {
  const [query, setQuery] = useState("");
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
      <form onSubmit={onSubmit} className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
        <textarea
          id="query"
          rows={3}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          // Enter sends, Shift+Enter makes a new line.
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
          className="w-full resize-none text-lg text-gray-900 outline-none placeholder:text-gray-400"
          placeholder="What are you hungry for? Name a cuisine, a neighborhood, an occasion…"
        />
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-400">Enter to search · Shift+Enter for a new line</span>
          <button
            type="submit"
            disabled={status === "loading" || !query.trim()}
            className="rounded-full bg-emerald-700 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            {status === "loading" ? "Searching…" : "Search"}
          </button>
        </div>
      </form>
      <div className="flex flex-wrap gap-2">
        {EXAMPLES.map((example) => (
          <button
            key={example.prompt}
            type="button"
            onClick={() => setQuery(example.prompt)}
            className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-left text-sm text-gray-700 hover:border-emerald-700 hover:text-emerald-800"
          >
            <span className="mr-2 text-xs font-medium uppercase tracking-wide text-emerald-700">{example.layout}</span>
            {example.prompt}
          </button>
        ))}
      </div>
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
