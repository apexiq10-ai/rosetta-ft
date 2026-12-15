import FieldDesk from "@/src/desk/FieldDesk";
import { scenario } from "@/src/scenario/halden";
import { validateScenario } from "@/src/scenario/validate";

// Runs at build time (the page is static), so a broken scenario fails
// `npm run build` instead of reaching the room.
const errors = validateScenario(scenario);
if (errors.length > 0) {
  throw new Error(`Scenario invalid:\n${errors.join("\n")}`);
}

export default function Home() {
  return <FieldDesk scenario={scenario} />;
}
