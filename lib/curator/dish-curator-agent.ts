import Anthropic from "@anthropic-ai/sdk";
import type { Restaurant } from "@/lib/search/places";

const client = new Anthropic();
const AGENT_ID = "agent_01P3HRuADRueTzUiGaigPqKw";
const ENVIRONMENT_ID = "env_01AxJNC5ECB5TkJTj84dNqqY";

// Asks the Dish Curator (Claude Managed Agent) about every restaurant in one session.
// Returns one display string per restaurant, in the same order.
export async function dishCurator(restaurants: Restaurant[]): Promise<string[]> {
  const session = await client.beta.sessions.create({
    agent: { type: "agent", id: AGENT_ID },
    environment_id: ENVIRONMENT_ID,
  });
  // Open the stream before sending, so no events are missed.
  const stream = await client.beta.sessions.events.stream(session.id);
  const places = restaurants.map(({ name, address }) => ({ name, address }));
  await client.beta.sessions.events.send(session.id, {
    events: [{ type: "user.message", content: [{ type: "text", text: JSON.stringify(places) }] }],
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
    signatureDishes: { name: string }[];
  }[];
  return curated.map(
    (place) => "Try: " + place.signatureDishes.map((dish) => dish.name).join(", "),
  );
}
