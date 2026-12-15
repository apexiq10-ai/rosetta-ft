// Validates a scenario: every link resolves, every flagged line carries a fix,
// no clean line carries one, ids are unique, and no string contains an em
// dash. The page calls this at build time, so a broken scenario fails the
// build instead of reaching the room.

import type { Scenario } from "./types";

export function validateScenario(scenario: Scenario): string[] {
  const errors: string[] = [];
  const fail = (msg: string) => errors.push(msg);

  const ruleIds = new Set(scenario.rules.map(r => r.id));
  const sourceIds = new Set(scenario.sources.map(s => s.id));

  function unique(label: string, ids: string[]) {
    const seen = new Set<string>();
    for (const id of ids) {
      if (seen.has(id)) fail(`Duplicate ${label} id: ${id}`);
      seen.add(id);
    }
  }

  unique("source", scenario.sources.map(s => s.id));
  unique("rule", scenario.rules.map(r => r.id));
  unique("rule code", scenario.rules.map(r => r.code));
  unique("asset", scenario.assets.map(a => a.id));
  unique("line", scenario.assets.flatMap(a => a.lines.map(l => l.id)));
  unique("persona", scenario.personas.map(p => p.id));

  for (const rule of scenario.rules) {
    if (!sourceIds.has(rule.sourceId)) fail(`Rule ${rule.id} cites unknown source ${rule.sourceId}`);
  }
  for (const id of scenario.trigger.ruleIds) {
    if (!ruleIds.has(id)) fail(`Trigger cites unknown rule ${id}`);
  }

  let flagged = 0;
  for (const asset of scenario.assets) {
    for (const line of asset.lines) {
      if (asset.kind === "Deck" && !line.slide) fail(`Deck line ${line.id} has no slide layout`);
      if (line.slide?.layout === "content" && !line.slide.heading) fail(`Content slide ${line.id} has no heading`);
      if (line.status === "ok" && line.fix) fail(`Line ${line.id} is ok but carries a fix`);
      if (line.status !== "ok") {
        flagged++;
        if (!line.fix) fail(`Line ${line.id} is ${line.status} but has no fix`);
        else {
          if (line.fix.ruleIds.length === 0) fail(`Fix on ${line.id} cites no rule`);
          for (const id of line.fix.ruleIds) {
            if (!ruleIds.has(id)) fail(`Fix on ${line.id} cites unknown rule ${id}`);
          }
        }
      }
    }
  }
  if (flagged === 0) fail("Scenario has no flagged lines");

  for (const persona of scenario.personas) {
    for (const id of persona.ruleIds) {
      if (!ruleIds.has(id)) fail(`Persona ${persona.id} cites unknown rule ${id}`);
    }
    if (persona.objections.length === 0) fail(`Persona ${persona.id} has no objections`);
    for (const o of persona.objections) {
      for (const id of o.ruleIds) {
        if (!ruleIds.has(id)) fail(`Objection ${o.id} cites unknown rule ${id}`);
      }
    }
  }
  unique("objection", scenario.personas.flatMap(p => p.objections.map(o => o.id)));

  // House style: no em dashes anywhere on screen.
  function walk(value: unknown, path: string) {
    if (typeof value === "string") {
      if (value.includes("\u2014")) fail(`Em dash in ${path}`);
    } else if (Array.isArray(value)) {
      value.forEach((v, i) => walk(v, `${path}[${i}]`));
    } else if (value && typeof value === "object") {
      for (const [k, v] of Object.entries(value)) walk(v, `${path}.${k}`);
    }
  }
  walk(scenario, "scenario");
  return errors;
}
