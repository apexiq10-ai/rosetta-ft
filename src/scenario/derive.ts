// Derived views of a scenario. Counts on screen are computed here, never typed
// into copy, so the numbers can't drift from the lines they count.

import type { Asset, AssetLine, Fix, Rule, Scenario, Source } from "./types";

export type FlaggedLine = AssetLine & { fix: Fix; asset: Asset };

export function flaggedLines(s: Scenario): FlaggedLine[] {
  return s.assets.flatMap(asset =>
    asset.lines
      .filter((line): line is AssetLine & { fix: Fix } => line.status !== "ok" && !!line.fix)
      .map(line => ({ ...line, asset })),
  );
}

export function flagCount(asset: Asset): number {
  return asset.lines.filter(l => l.status !== "ok").length;
}

export function stats(s: Scenario) {
  const flagged = flaggedLines(s);
  const flaggedAssetIds = new Set(flagged.map(f => f.asset.id));
  const heldAssetIds = new Set(flagged.filter(f => f.fix.toLegal).map(f => f.asset.id));
  return {
    assets: s.assets.length,
    lines: s.assets.reduce((n, a) => n + a.lines.length, 0),
    flagged: flagged.length,
    blocked: flagged.filter(f => f.status === "blocked").length,
    scoped: flagged.filter(f => f.status === "scope").length,
    toLegal: flagged.filter(f => f.fix.toLegal).length,
    readyNow: flagged.filter(f => !f.fix.toLegal).length,
    assetsTouched: flaggedAssetIds.size,
    assetsClean: s.assets.length - flaggedAssetIds.size,
    assetsShipped: [...flaggedAssetIds].filter(id => !heldAssetIds.has(id)).length,
    assetsHeld: heldAssetIds.size,
  };
}

export function ruleById(s: Scenario, id: string): Rule {
  const rule = s.rules.find(r => r.id === id);
  if (!rule) throw new Error(`Unknown rule ${id}`);
  return rule;
}

export function sourceById(s: Scenario, id: string): Source {
  const source = s.sources.find(x => x.id === id);
  if (!source) throw new Error(`Unknown source ${id}`);
  return source;
}

export function pluralize(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}
