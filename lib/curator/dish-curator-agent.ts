import Anthropic from "@anthropic-ai/sdk";
import type { Restaurant } from "@/lib/search/places";
import type { Dish } from "@/lib/a2ui/catalog";

const client = new Anthropic();
const AGENT_ID = "agent_01P3HRuADRueTzUiGaigPqKw";
const ENVIRONMENT_ID = "env_01AxJNC5ECB5TkJTj84dNqqY";

// Asks the Dish Curator (Claude Managed Agent) about every restaurant in one session.
// Returns the signature dish names for each restaurant, in the same order.
export async function dishCurator(restaurants: Restaurant[]): Promise<Dish[][]> {
  const session = await client.beta.sessions.create({
    agent: { type: "agent", id: AGENT_ID },
    environment_id: ENVIRONMENT_ID,
  });
  // Open the stream before sending, so no events are missed.
  const stream = await client.beta.sessions.events.stream(session.id);
  const places = restaurants.map(({ name, address }) => ({ name, address }));
  await client.beta.sessions.events.send(session.id, {
    events: [
      {
        type: "user.message",
        content: [
          { type: "text", text: JSON.stringify(places) },
          // Image lookups made the curator too slow. Remove this line to get them back.
          { type: "text", text: "Do not look for dish images. Set every imageUrl to null." },
        ],
      },
    ],
  });

  let reply = "";
  for await (const event of stream) {
    if (event.type === "agent.message") {
      for (const block of event.content) if (block.type === "text") reply += block.text;
    }
    // A new session can report idle before it starts, so only stop once there is a reply.
    if (event.type === "session.status_idle" && reply) break;
  }

  const curated = JSON.parse(reply.slice(reply.indexOf("["), reply.lastIndexOf("]") + 1)) as {
    signatureDishes: Dish[];
  }[];
  return curated.map((place) =>
    place.signatureDishes.map(({ name, why, imageUrl }) => ({ name, why, imageUrl })),
  );
}
