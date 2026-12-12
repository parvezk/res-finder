"use client";

// Must stay first: it has to run before Lit loads.
import "@/lib/a2ui/quietLitDevWarning";

import { useEffect, useMemo, useRef, useState } from "react";
import Markdown from "react-markdown";
import {
  A2uiSurface,
  MarkdownComponentContext,
  type ReactCatalogComponent,
} from "@a2ui/react/v0_9";
// import { basicCatalog } from "@a2ui/web_core/v0_9/basic_catalog";
import { buildCatalog } from "@/lib/a2ui/catalog";
import { RestaurantCard } from "./RestaurantCard";
import { CompareTable } from "./CompareTable";
import { PhotoMosaic } from "./PhotoMosaic";
import { GuidePanel } from "./GuidePanel";
import { MessageProcessor, type A2uiMessage, type SurfaceModel } from "@a2ui/web_core/v0_9";

// The basic catalog's Text is Markdown. The renderer ships without a Markdown engine.
function TextMarkdown({ markdown }: { markdown: string }) {
  return <Markdown>{markdown}</Markdown>;
}

export default function A2uiView({ messages }: { messages: A2uiMessage[] }) {
  // One processor per view: it holds every surface's components and data.
  const processor = useMemo(
    () =>
      new MessageProcessor<ReactCatalogComponent>(
        [buildCatalog([RestaurantCard, CompareTable, PhotoMosaic, GuidePanel])],
        (action) => console.log("action", action),
      ),
    [],
  );
  const [surfaces, setSurfaces] = useState<SurfaceModel<ReactCatalogComponent>[]>([]);
  const applied = useRef(0); // how many messages the processor has taken so far

  // Track surfaces. Cleanup deletes them while the listeners are still attached.
  useEffect(() => {
    const created = processor.onSurfaceCreated((s) =>
      setSurfaces((prev) => [...prev.filter((p) => p.id !== s.id), s]),
    );
    const deleted = processor.onSurfaceDeleted((id) =>
      setSurfaces((prev) => prev.filter((s) => s.id !== id)),
    );
    return () => {
      for (const id of [...processor.model.surfacesMap.keys()]) processor.model.deleteSurface(id);
      applied.current = 0;
      created.unsubscribe();
      deleted.unsubscribe();
    };
  }, [processor]);

  // Streaming: apply only the messages that arrived since the last render.
  useEffect(() => {
    if (messages.length < applied.current) {
      // The list shrank, so a new search started. Clear the old surfaces.
      for (const id of [...processor.model.surfacesMap.keys()]) processor.model.deleteSurface(id);
      applied.current = 0;
    }
    for (const message of messages.slice(applied.current)) {
      const errors = processor.processMessagesWithErrors([message]);
      if (errors.length) console.warn("A2UI rejected a message", errors);
    }
    applied.current = messages.length;
  }, [processor, messages]);

  return (
    <MarkdownComponentContext.Provider value={TextMarkdown}>
      <div className="flex flex-col gap-4">
        {surfaces.map((s) => (
          <A2uiSurface key={s.id} surface={s} />
        ))}
      </div>
    </MarkdownComponentContext.Provider>
  );
}
