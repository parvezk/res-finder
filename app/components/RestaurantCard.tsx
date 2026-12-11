"use client";

import { useState } from "react";
import { createComponentImplementation } from "@a2ui/react/v0_9";
import { RestaurantCardApi, type Dish } from "@/lib/a2ui/catalog";

// The React side of RestaurantCard. Props arrive already resolved from the data model.
export const RestaurantCard = createComponentImplementation(RestaurantCardApi, ({ props }) => {
  const [open, setOpen] = useState<Dish | null>(null); // the dish shown in the popup
  const hero = props.variant === "hero";
  const dishes = (props.dishes ?? []) as Dish[];

  return (
    <article
      className={`flex gap-4 rounded-xl border bg-white p-4 ${hero ? "flex-col sm:flex-row" : ""}`}
    >
      {props.photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={props.photo}
          alt={props.name}
          className={`rounded-lg object-cover ${hero ? "h-64 w-full sm:w-1/2" : "h-24 w-24"}`}
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <h3 className={hero ? "text-2xl font-semibold" : "text-lg font-semibold"}>{props.name}</h3>
        <p className="text-sm text-gray-600">
          {props.meta} · {props.location}
        </p>
        {props.description && <p className="text-sm">{props.description}</p>}
        {dishes.length === 0 && <p className="text-sm text-gray-500">Finding signature dishes…</p>}
        <div className="flex flex-wrap gap-2">
          {dishes.map((dish) => (
            <button
              key={dish.name}
              onClick={() => setOpen(dish)}
              className="rounded-full border px-3 py-1 text-sm hover:bg-gray-100"
            >
              {dish.name}
            </button>
          ))}
        </div>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-10 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setOpen(null)}
        >
          <div role="dialog" className="flex w-full max-w-xl gap-4 rounded-xl bg-white p-4">
            {open.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={open.imageUrl}
                alt={open.name}
                className="h-40 w-40 shrink-0 rounded-lg object-cover"
              />
            ) : (
              <div className="h-40 w-40 shrink-0 rounded-lg bg-gray-200" />
            )}

            <div className="flex flex-col gap-2">
              <h4 className="text-xl font-semibold">{open.name}</h4>
              <p className="text-sm text-gray-600">{props.name}</p>
              <p className="text-sm">{open.why}</p>
            </div>
          </div>
        </div>
      )}
    </article>
  );
});
