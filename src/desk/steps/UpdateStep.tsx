"use client";

import { useEffect, useState } from "react";
import { Card } from "@astryxdesign/core/Card";
import { HStack, StackItem, VStack } from "@astryxdesign/core/Stack";
import { Spinner } from "@astryxdesign/core/Spinner";
import { Text } from "@astryxdesign/core/Text";
import { flaggedLines, flagCount, pluralize, stats } from "@/src/scenario/derive";
import type { Scenario } from "@/src/scenario/types";
import { CheckGlyph, ClockGlyph, kindMark } from "../glyphs";
import { useReducedMotion } from "../useReducedMotion";
import ShipSummary from "./ShipStep";

/** The update run lasts exactly this long, at a constant pace. */
export const RUN_MS = 4000;

export type UpdatePhase = "idle" | "running" | "done" | "summary";

type Row = {
  id: string;
  mark: string;
  name: string;
  detail: string;
  held: boolean;
  doneLabel: string;
};

/**
 * Step 5: push every fix into its asset. One linear four-second run, rows
 * finishing in order, then success. "See what shipped" slides the summary in.
 */
export default function UpdateStep({
  scenario,
  phase,
  onRunComplete,
}: {
  scenario: Scenario;
  phase: UpdatePhase;
  onRunComplete: () => void;
}) {
  const reduced = useReducedMotion();
  const [elapsed, setElapsed] = useState(0);
  // After the slide lands, drop the run panel so the page is only as tall as the summary.
  const [settled, setSettled] = useState(false);
  const s = stats(scenario);
  const { update } = scenario.outcome;

  const held = new Set(flaggedLines(scenario).filter(f => f.fix.toLegal).map(f => f.asset.id));
  const rows: Row[] = [
    ...scenario.assets
      .filter(a => flagCount(a) > 0)
      .map(a => ({
        id: a.id,
        mark: kindMark[a.kind],
        name: a.name,
        detail: `${pluralize(flagCount(a), "line")} · ${a.owner}`,
        held: held.has(a.id),
        doneLabel: held.has(a.id) ? "Held for legal" : `Updated to ${a.nextVersion}`,
      })),
    {
      id: "note",
      mark: "#",
      name: update.noteItem,
      detail: `Draft for ${scenario.outcome.slackChannel}`,
      held: false,
      doneLabel: "Drafted",
    },
  ];

  useEffect(() => {
    if (phase !== "running") return;
    if (reduced) {
      onRunComplete();
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = now - start;
      setElapsed(Math.min(t, RUN_MS));
      if (t >= RUN_MS) {
        onRunComplete();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // onRunComplete is stable enough for a one-shot run; restarting on its
    // identity would replay the animation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, reduced]);

  const t = phase === "idle" ? 0 : phase === "running" ? elapsed : RUN_MS;
  const progress = t / RUN_MS;
  const slice = RUN_MS / rows.length;
  const stateOf = (i: number) =>
    phase === "idle" ? "queued" : t >= (i + 1) * slice ? "done" : t >= i * slice ? "active" : "queued";

  const runPanel = (
    <Card padding={6}>
      {phase === "done" || phase === "summary" ? (
        <div className="rz-success rz-fade">
          <span className="rz-success-mark">
            <CheckGlyph strokeWidth={2.6} />
          </span>
          <VStack gap={2} hAlign="center">
            <span className="rz-success-title rz-grad">{update.successTitle}</span>
            <Text color="secondary" textWrap="pretty" justify="center">
              {update.successBody}
            </Text>
          </VStack>
          <div className="rz-success-stats">
            <div>
              <span className="rz-numeral-md rz-grad">{s.assetsShipped}</span>
              <span>updated</span>
            </div>
            <div>
              <span className="rz-numeral-md">{s.assetsHeld}</span>
              <span>held for legal</span>
            </div>
            <div>
              <span className="rz-numeral-md">1</span>
              <span>note drafted</span>
            </div>
          </div>
        </div>
      ) : (
        <VStack gap={5}>
          <HStack gap={3} vAlign="end">
            <StackItem size="fill">
              <VStack gap={1}>
                <Text type="supporting" color="secondary">
                  {phase === "running" ? update.running : "Ready to update"}
                </Text>
                <Text weight="semibold" size="lg">
                  {`${pluralize(s.assetsTouched, "asset")} · ${pluralize(s.flagged, "line")}`}
                </Text>
              </VStack>
            </StackItem>
            <span className="rz-numeral-sm rz-pct">
              {Math.round(progress * 100)}
              <span className="rz-numeral-of">%</span>
            </span>
          </HStack>
          <div className="rz-track" role="progressbar" aria-label={update.running} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
            <i style={{ transform: `scaleX(${progress})` }} />
          </div>
          <div className="rz-rows" style={{ margin: "0 -16px" }}>
            {rows.map((row, i) => {
              const st = stateOf(i);
              const shown = st === "done" ? (row.held ? "held" : "done") : st;
              return (
                <div key={row.id} className="rz-run-row" data-state={shown}>
                  <span className="rz-kind">{row.mark}</span>
                  <VStack gap={0.5}>
                    <Text weight="semibold" color={st === "queued" ? "secondary" : "primary"}>
                      {row.name}
                    </Text>
                    <Text type="supporting" color="secondary">
                      {row.detail}
                    </Text>
                  </VStack>
                  <span className="rz-run-status" data-state={shown}>
                    {st === "queued" && "Queued"}
                    {st === "active" && (
                      <>
                        <Spinner size="sm" aria-label={`Updating ${row.name}`} />
                        Updating
                      </>
                    )}
                    {st === "done" && (
                      <>
                        <span className="rz-status-glyph rz-pop" data-held={row.held}>
                          {row.held ? <ClockGlyph /> : <CheckGlyph strokeWidth={3} />}
                        </span>
                        {row.doneLabel}
                      </>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </VStack>
      )}
    </Card>
  );

  if (phase === "summary" && (settled || reduced)) return <ShipSummary scenario={scenario} />;

  return (
    <div className="rz-slider">
      <div
        className="rz-slider-track"
        data-slid={phase === "summary"}
        onTransitionEnd={e => {
          if (e.target === e.currentTarget && phase === "summary") setSettled(true);
        }}>
        <div>{runPanel}</div>
        <div aria-hidden={phase !== "summary"}>{phase === "summary" && <ShipSummary scenario={scenario} />}</div>
      </div>
    </div>
  );
}
