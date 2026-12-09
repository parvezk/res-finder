"use client";

// Must stay first: it has to run before Lit loads.
import "@/lib/a2ui/quietLitDevWarning";

import { useEffect, useMemo, useState } from "react";
import Markdown from "react-markdown";
import {
  A2uiSurface,
  MarkdownComponentContext,
  type ReactCatalogComponent,
} from "@a2ui/react/v0_9";
import { basicCatalog } from "@a2ui/web_core/v0_9/basic_catalog";
import { MessageProcessor, type A2uiMessage, type SurfaceModel } from "@a2ui/web_core/v0_9";

// The basic catalog's Text is Markdown. The renderer ships without a Markdown engine.
function TextMarkdown({ markdown }: { markdown: string }) {
  return <Markdown>{markdown}</Markdown>;
}

export default function A2uiView({ messages }: { messages: A2uiMessage[] }) {
  // One processor per view: it holds every surface's components and data.
  const processor = useMemo(
    () =>
      new MessageProcessor<ReactCatalogComponent>([basicCatalog], (action) =>
        console.log("action", action),
      ),
    [],
  );
  const [surfaces, setSurfaces] = useState<SurfaceModel<ReactCatalogComponent>[]>([]);

  // Track surfaces and feed the messages in. Later this is where streamed chunks arrive.
  // One effect, so the listeners are still attached when cleanup deletes the surfaces.
  // Split in two, React's dev double-mount left a stale surface behind (duplicate key).
  useEffect(() => {
    const created = processor.onSurfaceCreated((s) =>
      setSurfaces((prev) => [...prev.filter((p) => p.id !== s.id), s]),
    );
    const deleted = processor.onSurfaceDeleted((id) =>
      setSurfaces((prev) => prev.filter((s) => s.id !== id)),
    );
    processor.processMessages(messages);
    return () => {
      for (const id of [...processor.model.surfacesMap.keys()]) processor.model.deleteSurface(id);
      created.unsubscribe();
      deleted.unsubscribe();
    };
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
