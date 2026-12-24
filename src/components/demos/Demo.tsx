import type { DemoId } from "@/content/projects";
import { AiLab } from "./AiLab";
import { Deciles } from "./Deciles";
import { Matching } from "./Matching";
import { SmartHome } from "./SmartHome";
import { Sync } from "./Sync";
import { Validator } from "./Validator";

const demos = { matching: Matching, sync: Sync, validator: Validator, deciles: Deciles, slash: AiLab, home: SmartHome };

export function Demo({ id }: { id: DemoId }) {
  const Component = demos[id];
  return <Component />;
}
