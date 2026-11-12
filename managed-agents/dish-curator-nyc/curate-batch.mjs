// Runs the Dish Curator Managed Agent once per query group and saves the JSON.
// Usage: ANTHROPIC_API_KEY=... node curate-batch.mjs [restaurants.json] [concurrency]
// Needs: npm i @anthropic-ai/sdk   (Node 18+)
import Anthropic from "@anthropic-ai/sdk";
import { readFile, writeFile, mkdir } from "node:fs/promises";

const AGENT_ID = "agent_01P3HRuADRueTzUiGaigPqKw";
const ENV_ID = "env_01AxJNC5ECB5TkJTj84dNqqY";
const input = process.argv[2] ?? "restaurants.json";
const concurrency = Number(process.argv[3] ?? 3);

const client = new Anthropic();
const groups = Object.entries(JSON.parse(await readFile(input, "utf8")));
await mkdir("out", { recursive: true });

async function curate([key, restaurants]) {
  const session = await client.beta.sessions.create({
    agent: { type: "agent", id: AGENT_ID },
    environment_id: ENV_ID,
  });
  // Open the stream before sending, so no events are missed (same order as the Console export).
  const stream = await client.beta.sessions.events.stream(session.id);
  await client.beta.sessions.events.send(session.id, {
    events: [{ type: "user.message", content: [{ type: "text", text: JSON.stringify(restaurants) }] }],
  });

  let text = "";
  let tools = 0;
  const started = Date.now();
  for await (const event of stream) {
    if (event.type === "agent.message") {
      for (const block of event.content) if (block.type === "text") text += block.text;
    } else if (event.type === "agent.tool_use") {
      tools++;
    } else if (event.type === "session.status_idle") {
      break;
    }
  }

  let parsed = null;
  try {
    parsed = JSON.parse(text.slice(text.indexOf("["), text.lastIndexOf("]") + 1));
  } catch {}
  const secs = Math.round((Date.now() - started) / 1000);
  await writeFile(`out/${key}.json`, parsed ? JSON.stringify(parsed, null, 2) : text);
  console.log(`${key}: ${parsed ? "ok" : "NOT JSON (raw saved)"}, ${tools} tool calls, ${secs}s, session ${session.id}`);
}

// Small worker pool so a few sessions run at once.
const queue = [...groups];
await Promise.all(
  Array.from({ length: concurrency }, async () => {
    while (queue.length) {
      const g = queue.shift();
      try { await curate(g); } catch (e) { console.error(`${g[0]}: failed`, e.message); }
    }
  }),
);
