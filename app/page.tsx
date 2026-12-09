import A2uiView from "./components/A2uiClient";
import { gridMessages, type CuratorPlace } from "@/lib/a2ui/fixtureMessages";
import korean from "@/fixtures/curator/korean-midtown.json";

export default function Home() {
  const messages = gridMessages("Korean in Midtown", korean as CuratorPlace[]);
  return (
    <main className="mx-auto max-w-3xl p-8">
      <A2uiView messages={messages} />
    </main>
  );
}
