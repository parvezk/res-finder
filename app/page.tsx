import SearchPanel from "./components/SearchPanel";

// Server component: the shell is pre-rendered. The search and the A2UI surface run in the browser.
export default function Home() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-8">
      <h1 className="text-2xl font-semibold">Restaurant Finder</h1>
      <SearchPanel />
    </main>
  );
}
