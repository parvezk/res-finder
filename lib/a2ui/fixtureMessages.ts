import type { A2uiMessage } from "@a2ui/web_core/v0_9";

export type CuratorPlace = {
  place: string;
  signatureDishes: { name: string; why: string; priceHint: string | null }[];
  vibeTags: string[];
  bestFor: string;
  sources: string[];
  addressNote?: string;
};

const SURFACE = "restaurants";
const BASIC_CATALOG = "https://a2ui.org/specification/v0_9/catalogs/basic/catalog.json";

export function gridMessages(title: string, places: CuratorPlace[]): A2uiMessage[] {
  return [
    // 1. Open a canvas.
    { version: "v0.9", createSurface: { surfaceId: SURFACE, catalogId: BASIC_CATALOG } },

    // 2. Structure: a flat list of components linked by id. "card" is a template repeated per item.
    {
      version: "v0.9",
      updateComponents: {
        surfaceId: SURFACE,
        components: [
          { id: "root", component: "Column", children: ["title", "list"] },
          { id: "title", component: "Text", variant: "h1", text: { path: "/title" } },
          {
            id: "list",
            component: "List",
            direction: "vertical",
            children: { componentId: "card", path: "/items" },
          },
          { id: "card", component: "Card", child: "card-body" },
          { id: "card-body", component: "Column", children: ["name", "bestFor", "tags", "dishes"] },
          { id: "name", component: "Text", variant: "h3", text: { path: "name" } },
          { id: "bestFor", component: "Text", text: { path: "bestFor" } },
          { id: "tags", component: "Text", text: { path: "tags" } },
          { id: "dishes", component: "Text", text: { path: "dishes" } },
        ],
      },
    },

    // 3. Data: shaped into plain strings here, so the UI only binds.
    {
      version: "v0.9",
      updateDataModel: {
        surfaceId: SURFACE,
        path: "/",
        value: {
          title,
          items: places.map((p) => ({
            name: p.place,
            bestFor: `Best for: ${p.bestFor}`,
            tags: p.vibeTags.join(" · "),
            dishes: `Try: ${p.signatureDishes
              .slice(0, 3)
              .map((d) => d.name)
              .join(", ")}`,
          })),
        },
      },
    },
  ];
}
