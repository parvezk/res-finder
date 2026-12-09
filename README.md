## Restaurant Finder | Gen UI

```
browser ── POST /api/chat { query } ──▶ route handler (AI SDK streamText, Claude)
                                        │  tool: searchRestaurants(query) ──▶ Google Places Text Search
                                        ◀─ A2UI messages, streamed as SSE lines
browser: fetch + read stream ──▶ processor.processMessages(chunk) ──▶ cards appear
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
