import { z } from "zod";

export const restaurantSchema = z.object({
  placeId: z.string(),
  name: z.string(),
  address: z.string(),
  location: z.string(), // short form, e.g. "14 E 33rd St, New York"
  description: z.string().nullable(),
  photo: z.string().nullable(), // a URL on our own /api/photo route
  rating: z.number().nullable(),
  reviews: z.number().nullable(),
  price: z.string().nullable(),
});
export type Restaurant = z.infer<typeof restaurantSchema>;

const PRICE: Record<string, string> = {
  PRICE_LEVEL_INEXPENSIVE: "$",
  PRICE_LEVEL_MODERATE: "$$",
  PRICE_LEVEL_EXPENSIVE: "$$$",
  PRICE_LEVEL_VERY_EXPENSIVE: "$$$$",
};

type Place = {
  id: string;
  displayName?: { text: string };
  formattedAddress?: string;
  shortFormattedAddress?: string;
  editorialSummary?: { text: string };
  photos?: { name: string }[];
  rating?: number;
  userRatingCount?: number;
  priceLevel?: string;
};

const GOOGLE_PLACES_FIELD_MASK =
  "places.id,places.displayName,places.formattedAddress,places.shortFormattedAddress,places.editorialSummary,places.photos.name,places.rating,places.userRatingCount,places.priceLevel";

// Google Places API (New), Text Search. The field mask keeps the response (and the bill) small.
export async function searchRestaurants(query: string, limit = 5): Promise<Restaurant[]> {
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": process.env.GOOGLE_PLACES_API_KEY ?? "",
      "X-Goog-FieldMask": GOOGLE_PLACES_FIELD_MASK,
    },
    body: JSON.stringify({ textQuery: query, includedType: "restaurant", pageSize: limit }),
  });
  if (!res.ok) throw new Error(`Places search failed: ${res.status} ${await res.text()}`);
  const data = (await res.json()) as { places?: Place[] };
  return (data.places ?? []).map((p) => ({
    placeId: p.id,
    name: p.displayName?.text ?? "Unknown",
    address: p.formattedAddress ?? "",
    location: p.shortFormattedAddress ?? "",
    description: p.editorialSummary?.text ?? null,
    photo: p.photos?.[0] ? `/api/photo?name=${p.photos[0].name}` : null,
    rating: p.rating ?? null,
    reviews: p.userRatingCount ?? null,
    price: p.priceLevel ? (PRICE[p.priceLevel] ?? null) : null,
  }));
}
