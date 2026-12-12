"use client";

import { useState } from "react";
import { createComponentImplementation } from "@a2ui/react/v0_9";
import { GuidePanelApi } from "@/lib/a2ui/catalog";
import { useRows } from "./useRows";

// A two-column CSS grid: a ranked list on the left, the selected place on the right
// with its photo and a small grid of dishes that says why to order each one.
export const GuidePanel = createComponentImplementation(GuidePanelApi, ({ props, context }) => {
  const rows = useRows(props.rows, context);
  const [selected, setSelected] = useState(0);
  const row = rows[selected] ?? rows[0];
  if (!row) return null;
  return (
    <div className="grid gap-4 rounded-2xl border bg-white p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <ol className="flex flex-col gap-1">
        {rows.map((r, i) => (
          <li key={r.name}>
            <button
              onClick={() => setSelected(i)}
              className={`grid w-full grid-cols-[2rem_1fr] items-center rounded-xl p-2 text-left ${
                r === row ? "bg-emerald-50 text-emerald-900" : "hover:bg-gray-50"
              }`}
            >
              <span className="text-xl font-semibold text-gray-400">{i + 1}</span>
              <span className="min-w-0">
                <span className="block truncate font-semibold">{r.name}</span>
                <span className="block truncate text-xs text-gray-500">{r.meta}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>

      <section className="flex min-w-0 flex-col gap-3">
        {row.photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={row.photo} alt={row.name} className="h-52 w-full rounded-xl object-cover" />
        )}
        <h3 className="text-2xl font-semibold">{row.name}</h3>
        <p className="text-sm text-gray-600">
          {row.meta} · {row.location}
        </p>
        {row.description && <p className="text-sm">{row.description}</p>}
        <h4 className="text-xs font-medium uppercase tracking-wide text-emerald-700">What to order</h4>
        {!row.dishes?.length && <p className="text-sm text-gray-500">Finding signature dishes…</p>}
        <ul className="grid gap-2 sm:grid-cols-2">
          {row.dishes?.map((dish) => (
            <li key={dish.name} className="rounded-xl border p-3">
              <p className="font-semibold">{dish.name}</p>
              <p className="text-sm text-gray-600">{dish.why}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
});
