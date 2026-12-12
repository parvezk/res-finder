import { streamText, tool, stepCountIs } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { z } from "zod";
import { searchRestaurants } from "@/lib/search/places";
import { SYSTEM_PROMPT } from "@/lib/a2ui/systemPrompt";
import { createChecker } from "@/lib/a2ui/checker";
import { dishCurator } from "@/lib/curator/dish-curator-agent";
import type { Dish } from "@/lib/a2ui/catalog";

// The Dish Curator can take well over a minute. 300 is the most Vercel allows here.
export const maxDuration = 300;

export async function POST(req: Request) {
  const { query } = (await req.json()) as { query: string };
  let dishes: Promise<Dish[][]> = Promise.resolve([]);

  // Everything the browser receives goes through write(). A status is one extra JSON line.
  const encoder = new TextEncoder();
  const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();
  const writer = writable.getWriter();
  // If the browser has gone away the stream is already closed, so a failed write is ignored.
  const write = (text: string) => void writer.write(encoder.encode(text)).catch(() => {});
  const status = (text: string) => write(`\n${JSON.stringify({ status: text })}\n`);

  const result = streamText({
    model: anthropic("claude-opus-5-5"),
    system: SYSTEM_PROMPT,
    prompt: query,
    // Stop the model when the browser cancels the request.
    abortSignal: req.signal,
    tools: {
      searchRestaurants: tool({
        description:
          "Find real restaurants for a cuisine and area. Returns name, address, rating and price.",
        inputSchema: z.object({
          query: z.string().describe('Search text, e.g. "Korean restaurants in Midtown Manhattan"'),
          limit: z.number().int().min(1).max(10).default(5),
        }),
        execute: async ({ query, limit }) => {
          status("Searching Google Places…");
          // If Places fails, Claude gets an empty list and says so, instead of the request crashing.
          const found = await searchRestaurants(query, limit).catch((error) => {
            console.error("places", error);
            return [];
          });
          status(`Found ${found.length} places. Claude is composing the UI…`);
          // Start the curator now. It works while Claude writes the grid.
          dishes = dishCurator(found).catch((error) => (console.error("curator", error), []));
          return found;
        },
      }),
    },
    // Step 1: Claude calls the tool. Step 2: Claude writes the A2UI messages.
    stopWhen: stepCountIs(3),
    onFinish: ({ text, totalUsage }) => {
      console.log("usage", totalUsage);
      const check = createChecker();
      const problems = text
        .split("\n")
        .filter((l) => l.trim().startsWith("{"))
        .flatMap(check);
      if (problems.length) console.warn("A2UI problems", problems);
    },
  });

  // The grid streams first. Then each card gets its dishes as one small data update.
  (async () => {
    try {
      for await (const chunk of result.textStream) write(chunk);
      if (req.signal.aborted) return;
      status("Dish Curator is finding signature dishes…");
      (await dishes).forEach((value, i) => {
        const update = { surfaceId: "restaurants", path: `/items/${i}/dishes`, value };
        write(`\n${JSON.stringify({ version: "v0.9", updateDataModel: update })}\n`);
      });
      status("");
    } catch (error) {
      if (!req.signal.aborted) console.error("search stream", error);
    } finally {
      // Closing throws if the browser already cancelled the response.
      await writer.close().catch(() => {});
    }
  })();
  return new Response(readable);
}
