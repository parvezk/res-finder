import { MessageProcessor, STRICT_VALIDATION } from "@a2ui/web_core/v0_9";
// import { basicCatalog } from "@a2ui/web_core/v0_9/basic_catalog";
import {
  buildCatalog,
  CompareTableApi,
  GuidePanelApi,
  PhotoMosaicApi,
  RestaurantCardApi,
} from "@/lib/a2ui/catalog";

// A server-side renderer with no screen. It applies each message the way the browser will,
// under strict rules: a root must exist, every child id must be defined, and types must be in the catalog.
export function createChecker() {
  const processor = new MessageProcessor(
    [buildCatalog([RestaurantCardApi, CompareTableApi, PhotoMosaicApi, GuidePanelApi])],
    undefined,
    {
      validationConfig: STRICT_VALIDATION,
    },
  );

  // Returns the problems with one line of Claude's output. An empty list means it is safe to send.
  return function check(line: string): string[] {
    let message: unknown;
    try {
      message = JSON.parse(line);
    } catch {
      return [`Not valid JSON: ${line.slice(0, 80)}`];
    }
    return processor
      .processMessagesWithErrors([message])
      .map((e) => `${e.error.code}: ${e.error.message}`);
  };
}
