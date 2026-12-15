// CLI check for the scenario. Needs Node 22.6+ (built-in type stripping).
// The same check also runs inside `npm run build`, on any Node version.
// Run: npm run validate

import { scenario } from "../src/scenario/halden.ts";
import { validateScenario } from "../src/scenario/validate.ts";

const errors = validateScenario(scenario);
if (errors.length > 0) {
  console.error(`Scenario invalid (${errors.length}):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
const flagged = scenario.assets.flatMap(a => a.lines).filter(l => l.status !== "ok").length;
console.log(`Scenario valid: ${scenario.assets.length} assets, ${flagged} flagged lines, ${scenario.rules.length} rules.`);
