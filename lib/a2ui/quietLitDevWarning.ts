// Lit (under the A2UI basic catalog) logs "Lit is in dev mode" once in development.
// This is Lit's documented opt-out. Import it before anything that loads Lit.
const g = globalThis as { litIssuedWarnings?: Set<string> };
(g.litIssuedWarnings ??= new Set()).add("dev-mode");

export {};
