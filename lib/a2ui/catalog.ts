import { z } from "zod";
import { Catalog, CommonSchemas, type ComponentApi } from "@a2ui/web_core/v0_9";
import { basicCatalog } from "@a2ui/web_core/v0_9/basic_catalog";

export const CATALOG_ID = "https://res-finder.vercel.app/catalog/v1.json";

// The contract Claude writes against: a name and a schema. No React in this file,
// so the server (checker) and the browser (renderer) can both import it.
export const RestaurantCardApi = {
  name: "RestaurantCard",
  schema: z.object({
    variant: CommonSchemas.DynamicString.optional(), // "hero" | "compact"
    name: CommonSchemas.DynamicString,
    meta: CommonSchemas.DynamicString, // "4.6 ★ (1,213 reviews) · $$"
    location: CommonSchemas.DynamicString,
    description: CommonSchemas.DynamicString.optional(),
    photo: CommonSchemas.DynamicString.optional(),
    dishes: CommonSchemas.DynamicValue.optional(), // [{ name, why }]
  }),
};
export type Dish = { name: string; why: string; imageUrl?: string | null };

// A dense table for "compare" questions. One prop: the array of restaurants.
export const CompareTableApi = {
  name: "CompareTable",
  schema: z.object({ rows: CommonSchemas.DynamicValue }),
};

// Two CSS grid layouts. Like CompareTable, each takes the whole array of restaurants.
export const PhotoMosaicApi = {
  name: "PhotoMosaic",
  schema: z.object({ rows: CommonSchemas.DynamicValue }),
};
export const GuidePanelApi = {
  name: "GuidePanel",
  schema: z.object({ rows: CommonSchemas.DynamicValue }),
};

// Our catalog = every basic component + our own. The server passes the Apis above,
// the browser passes the React implementations of them.
export function buildCatalog<T extends ComponentApi>(ours: T[]) {
  return new Catalog(
    CATALOG_ID,
    "v0.9",
    [...basicCatalog.components.values(), ...ours],
    [...basicCatalog.functions.values()],
  );
}
