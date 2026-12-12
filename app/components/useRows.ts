"use client";

import { useEffect, useState } from "react";
import type { Dish } from "@/lib/a2ui/catalog";

export type Row = {
  name: string;
  meta: string;
  location: string;
  description?: string | null;
  photo?: string | null;
  dishes?: Dish[];
};

// For components bound to the whole /items array. A2UI edits the data in place, so a late
// change inside one row (its dishes) does not re-render the component. Listen ourselves.
export function useRows(
  initial: unknown,
  context: {
    componentModel: { properties: Record<string, unknown> };
    dataContext: {
      dataModel: {
        subscribe: (path: string, onChange: (value: unknown) => void) => { unsubscribe: () => void };
      };
    };
  },
) {
  const [rows, setRows] = useState((initial ?? []) as Row[]);
  useEffect(() => {
    const { path } = context.componentModel.properties.rows as { path: string };
    const sub = context.dataContext.dataModel.subscribe(path, (value) =>
      setRows([...((value ?? []) as Row[])]),
    );
    return () => sub.unsubscribe();
  }, [context]);
  return rows;
}
