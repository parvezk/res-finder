## Restaurant Finder | Gen UI

## Data Flow

```text
browser ── POST /api/chat { query } ──▶ route handler (AI SDK streamText, Claude)
                                        │  tool: searchRestaurants(query) ──▶ Google Places Text Search
                                        ◀─ A2UI messages, streamed as SSE lines
browser: fetch + read stream ──▶ processor.processMessages(chunk) ──▶ cards appear
```

## Validation Loop

```text
Claude ── line ──▶ checker (strict A2UI rules, on the server)
                     ├─ valid   ──▶ send to browser ──▶ cards appear
                     └─ invalid ──▶ collect the error
end of reply: no errors ──▶ done
              errors    ──▶ tell browser "retry" ──▶ send Claude its reply + errors ──▶ one more attempt
```

- The same MessageProcessor the browser uses, run on the server with no screen. It only needs @a2ui/web_core, which works in Node.
- STRICT_VALIDATION is the key. By default the processor is lenient, so a card pointing at a missing child passes silently. Strict mode rejects a missing root, undefined child ids and unknown component types.

## Dish layer

```text
search tool returns ──▶ curator session starts (runs in the background, about 40 s)
Claude writes the grid ──▶ cards appear, each with "Finding signature dishes…"
curator finishes ──▶ one updateDataModel per card: /items/0/dishes, /items/1/dishes, …

```

## A catalog of Custom components

```text

catalog.ts        the contract: name + schema         (server and browser)
RestaurantCard    the React drawing of that contract  (browser only)
system prompt     tells Claude the component exists and when to use hero or compact
Claude            sends {"component":"RestaurantCard", ...} and sets "variant" per restaurant
```

## CompareTable and dish notes

```text
second component  ──▶ Claude now has a real choice: cards or a table
dishes            ──▶ from names to { name, why }, so the popup shows the curator's reason
```

## Setup

Run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
