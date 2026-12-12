import SearchPanel from "./components/SearchPanel";

// Server component: the shell is pre-rendered. The search and the A2UI surface run in the browser.
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-16">
      <header className="flex flex-col gap-3">
        <p className="text-sm font-medium uppercase tracking-widest text-emerald-700">Generative UI · A2UI</p>
        <h1 className="text-4xl font-semibold tracking-tight">Restaurant Finder</h1>
        <p className="text-lg text-gray-500">
          Describe what you are in the mood for. Claude searches Google Places and builds the page to fit the
          question: one pick, a list, or a comparison.
        </p>
      </header>
      <SearchPanel />
    </main>
  );
}
