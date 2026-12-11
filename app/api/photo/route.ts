// Streams a Google Places photo, so the API key never reaches the browser.
export async function GET(req: Request) {
  const name = new URL(req.url).searchParams.get("name") ?? "";
  if (!/^places\/[\w-]+\/photos\/[\w-]+$/.test(name))
    return new Response("Bad name", { status: 400 });

  const key = process.env.GOOGLE_PLACES_API_KEY;
  const res = await fetch(
    `https://places.googleapis.com/v1/${name}/media?maxWidthPx=800&key=${key}`,
  );
  return new Response(res.body, {
    status: res.status,
    headers: {
      "Content-Type": res.headers.get("Content-Type") ?? "image/jpeg",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
