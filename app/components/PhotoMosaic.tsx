"use client";

import { createComponentImplementation } from "@a2ui/react/v0_9";
import { PhotoMosaicApi } from "@/lib/a2ui/catalog";
import { useRows } from "./useRows";

// A photo-led CSS grid: four columns, fixed row height. The first place takes a 2 x 2 tile,
// the rest fill the cells around it. Text sits on the photo.
export const PhotoMosaic = createComponentImplementation(PhotoMosaicApi, ({ props, context }) => {
  const rows = useRows(props.rows, context);
  if (rows.length === 0) return null;
  return (
    <div className="grid auto-rows-[170px] grid-flow-dense grid-cols-2 gap-3 sm:grid-cols-4">
      {rows.map((row, i) => {
        const big = i === 0;
        // With few places, widen the small tiles so the grid has no holes.
        const wide = i > 0 && (rows.length <= 3 || (rows.length === 4 && i === 1));
        return (
          <figure
            key={row.name}
            className={`relative overflow-hidden rounded-2xl bg-gray-300 ${
              big ? "col-span-2 row-span-2" : wide ? "col-span-2" : ""
            }`}
          >
            {row.photo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={row.photo} alt={row.name} className="absolute inset-0 h-full w-full object-cover" />
            )}
            <figcaption className="absolute inset-0 flex flex-col justify-end gap-1 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-3 text-white">
              <h3 className={big ? "text-2xl font-semibold" : "text-sm font-semibold"}>{row.name}</h3>
              <p className="text-xs text-white/80">{row.meta}</p>
              {big && <p className="text-xs text-white/80">{row.location}</p>}
              {big && row.description && <p className="text-sm">{row.description}</p>}
              <p className="truncate text-xs text-emerald-200">
                {row.dishes?.length
                  ? row.dishes
                      .slice(0, big ? 3 : 1)
                      .map((dish) => dish.name)
                      .join(" · ")
                  : "Finding signature dishes…"}
              </p>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
});
