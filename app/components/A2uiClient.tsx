"use client";

import dynamic from "next/dynamic";

// Load A2uiView only in the browser, never during server rendering.
const A2uiClient = dynamic(() => import("./A2uiView"), {
  ssr: false,
  loading: () => <p>Loading…</p>,
});
export default A2uiClient;
