"use client";

import { useEffect, useState } from "react";
import { createComponentImplementation } from "@a2ui/react/v0_9";
import { CompareTableApi, type Dish } from "@/lib/a2ui/catalog";

type Row = { name: string; meta: string; location: string; dishes?: Dish[] };

export const CompareTable = createComponentImplementation(CompareTableApi, ({ props, context }) => {
  // A2UI edits the data in place, so a late change inside a row looks like "same value" to the
  // binder and no render happens. Listen to the data model ourselves and keep our own copy.
  // The component subscribes to its own path and keeps a fresh copy.
  const [rows, setRows] = useState((props.rows ?? []) as Row[]);
  useEffect(() => {
    const { path } = context.componentModel.properties.rows as { path: string };
    const sub = context.dataContext.dataModel.subscribe(path, (value) =>
      setRows([...((value ?? []) as Row[])]),
    );
    return () => sub.unsubscribe();
  }, [context]);
  if (rows.length === 0) return null;
  return (
    <table className="w-full rounded-xl border bg-white text-left text-sm">
      <thead className="text-xs uppercase text-gray-500">
        <tr>
          <th className="p-3">Place</th>
          <th className="p-3">Rating and price</th>
          <th className="p-3">Where</th>
          <th className="p-3">Order this</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.name} className="border-t">
            <th className="p-3 font-semibold">{row.name}</th>
            <td className="p-3">{row.meta}</td>
            <td className="p-3 text-gray-600">{row.location}</td>
            <td className="p-3">{row.dishes?.[0]?.name ?? "…"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
});
