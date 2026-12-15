"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { flaggedLines, flagCount, stats } from "@/src/scenario/derive";
import type { Scenario } from "@/src/scenario/types";
import { CheckGlyph, ClockGlyph, kindMark } from "./glyphs";
import { useReducedMotion } from "./useReducedMotion";

// ---------------------------------------------------------------------------
// The hero demo: the whole Field Desk story played as a short film on the
// home screen. Same engine as the original Rosetta hero: a fixed 640 x 420
// canvas scaled to its column, a frame clock, a cursor standing in for the
// rep, and a stepper that doubles as the legend and a scrubber. Every word
// on the canvas comes from the scenario.
// ---------------------------------------------------------------------------

const W = 640;
const H = 420;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

type Frame = { phase: number; sub: number; ms: number };

const FRAMES: Frame[] = [
  { phase: 0, sub: 0, ms: 3000 }, // the rule lands over the field's assets
  { phase: 1, sub: 0, ms: 3400 }, // the scan sweeps them
  { phase: 2, sub: 0, ms: 900 }, // the cursor picks the first fix
  { phase: 2, sub: 1, ms: 1900 }, // the fix opens, proposed
  { phase: 2, sub: 2, ms: 2100 }, // approved, the field confirms
  { phase: 3, sub: 0, ms: 4200 }, // three buyers, three talk tracks
  { phase: 4, sub: 0, ms: 1000 }, // the update button
  { phase: 4, sub: 1, ms: 500 }, // pressed
  { phase: 4, sub: 2, ms: 4000 }, // the run: four seconds, linear
  { phase: 4, sub: 3, ms: 2800 }, // success
];
const PRE: Frame = { phase: -1, sub: 0, ms: 0 };
const RUN_MS = 4000;
const SCAN_MS = 1900;

const phaseMs = (phase: number) => FRAMES.filter(f => f.phase === phase).reduce((n, f) => n + f.ms, 0);
const firstFrameOf = (phase: number) => FRAMES.findIndex(f => f.phase === phase);
const lastFrameOf = (phase: number) => FRAMES.length - 1 - [...FRAMES].reverse().findIndex(f => f.phase === phase);
const STATIC_FRAME = lastFrameOf(2);

// ---- Layout, in stage pixels -------------------------------------------------

const DOC = { w: 134, h: 96, gap: 14, x0: 31, y0: 152 };
const docPos = (i: number) => ({
  x: DOC.x0 + (i % 4) * (DOC.w + DOC.gap),
  y: DOC.y0 + Math.floor(i / 4) * (DOC.h + DOC.gap),
});
const RULE_BIG = { x: 110, y: 34, w: 420, h: 96 };
const RULE_BAR = { x: 31, y: 26, w: 578, h: 46 };
const FIX = { x: 66, y: 30, w: 508, h: 342 };
const APPROVE = { w: 112, h: 38 };
const BUTTON = { x: 196, y: 186, w: 248, h: 48 };
const PANEL = { x: 104, y: 30, w: 432, h: 352 };
const PERSONA = { y: 74, w: 182, h: 300, gap: 16 };

const CURSOR: Record<string, [number, number]> = {
  "-1": [600, 450],
  "0": [560, 392],
  "1": [600, 110],
  "2": [100, 206],
  "3": [300, 250],
  "4": [FIX.x + FIX.w - 22 - APPROVE.w / 2 + 8, FIX.y + FIX.h - 22 - APPROVE.h / 2 + 6],
  "5": [560, 396],
  "6": [BUTTON.x + BUTTON.w / 2 + 10, BUTTON.y + BUTTON.h / 2 + 6],
  "7": [BUTTON.x + BUTTON.w / 2 + 10, BUTTON.y + BUTTON.h / 2 + 6],
  "8": [590, 400],
  "9": [590, 400],
};

function move(ms = 700, delay = 0): CSSProperties {
  return {
    transitionProperty:
      "left, top, width, height, opacity, transform, background-color, color, border-color, box-shadow, background-size",
    transitionDuration: `${ms}ms`,
    transitionTimingFunction: EASE,
    transitionDelay: `${delay}ms`,
  };
}

/** First sentence, or the part before a colon, whichever is shorter. */
const firstSentence = (text: string) => {
  const m = text.match(/^.*?[.?!](\s|$)/);
  const sentence = (m ? m[0] : text).trim();
  const colon = text.indexOf(":");
  return colon > 0 && colon < sentence.length ? `${text.slice(0, colon)}.` : sentence;
};

/** Milliseconds since `key` last changed, while `active`. */
function useElapsed(active: boolean, key: string) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      setElapsed(now - start);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      setElapsed(0);
    };
  }, [active, key]);
  return active ? elapsed : 0;
}

// ---------------------------------------------------------------------------

export default function HeroStage({ scenario }: { scenario: Scenario }) {
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const fitRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState<number | null>(null);
  const [visible, setVisible] = useState(true);
  const [frameIndex, setFrameIndex] = useState(-1);
  const [run, setRun] = useState(0);

  useEffect(() => {
    const node = fitRef.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / W));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Stop the clock while the hero is scrolled away or the tab is hidden.
  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting && document.visibilityState === "visible"),
    );
    observer.observe(node);
    const onVisibility = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    if (reduced || !visible) return;
    const hold = frameIndex === -1 ? 450 : FRAMES[frameIndex].ms;
    const timer = window.setTimeout(() => {
      const next = (frameIndex + 1) % FRAMES.length;
      if (next === 0) setRun(r => r + 1);
      setFrameIndex(next);
    }, hold);
    return () => window.clearTimeout(timer);
  }, [frameIndex, run, reduced, visible]);

  const shownIndex = reduced && frameIndex === -1 ? STATIC_FRAME : frameIndex;
  const frame = shownIndex === -1 ? PRE : FRAMES[shownIndex];
  const { phase, sub } = frame;

  const scanT = useElapsed(phase === 1 && !reduced, `${run}-scan`);
  const runT = useElapsed(phase === 4 && sub === 2 && !reduced, `${run}-run`);

  const jump = (target: number) => {
    setRun(r => r + 1);
    setFrameIndex(reduced ? lastFrameOf(target) : firstFrameOf(target));
  };

  const s = stats(scenario);
  const lead = flaggedLines(scenario)[0];
  const leadIndex = scenario.assets.findIndex(a => a.id === lead.asset.id);
  const leadPos = docPos(leadIndex);
  const ruleCodes = lead.fix.ruleIds.map(id => scenario.rules.find(r => r.id === id)?.code).join(", ");
  const touched = scenario.assets.filter(a => flagCount(a) > 0);
  const heldIds = new Set(flaggedLines(scenario).filter(f => f.fix.toLegal).map(f => f.asset.id));
  const runRows = [
    ...touched.map(a => ({ id: a.id, mark: kindMark[a.kind], name: a.name, held: heldIds.has(a.id), version: a.nextVersion })),
    { id: "note", mark: "#", name: `${scenario.outcome.update.noteItem} · ${scenario.outcome.slackChannel}`, held: false, version: "" },
  ];

  // Scan: the beam crosses the grid; a column is read as the beam passes it.
  const beam = reduced || phase > 1 ? 1 : phase === 1 ? Math.min(1, Math.max(0, (scanT - 300) / SCAN_MS)) : 0;
  const isRead = (i: number) => phase > 1 || (phase === 1 && beam >= ((i % 4) + 0.6) / 4);
  const found = scenario.assets.reduce((n, a, i) => n + (isRead(i) ? flagCount(a) : 0), 0);

  // Update run: rows finish one after another, evenly, over four seconds.
  const slice = RUN_MS / runRows.length;
  const runProgress = phase === 4 && sub >= 3 ? 1 : phase === 4 && sub === 2 ? Math.min(1, runT / RUN_MS) : 0;
  const rowState = (i: number) => {
    if (phase === 4 && sub >= 3) return "done";
    if (!(phase === 4 && sub === 2)) return "queued";
    if (runT >= (i + 1) * slice) return "done";
    if (runT >= i * slice) return "active";
    return "queued";
  };

  const [cx, cy] = CURSOR[String(shownIndex)];
  const clicking = (phase === 2 && sub === 2) || (phase === 4 && sub === 1);
  const docsShown = phase === 0 || phase === 1 || (phase === 2 && sub === 0);
  const fixOpen = phase === 2 && sub >= 1;
  const confirmed = phase === 2 && sub === 2;
  const steps = scenario.steps;

  return (
    <div ref={rootRef} className="rz-hs">
      {/* Window chrome, kept at native size so it stays crisp. */}
      <div className="rz-hs-chrome">
        <span aria-hidden="true" className="rz-hs-lights">
          <i />
          <i />
          <i />
        </span>
        <span className="rz-hs-title">{`${scenario.app.name} · ${scenario.company.name}`}</span>
        <span className="rz-hs-now">
          {phase >= 0 && (
            <>
              <b>{String(phase + 1).padStart(2, "0")}</b>
              {steps[phase].label}
            </>
          )}
        </span>
      </div>

      <div ref={fitRef} aria-hidden="true" className="rz-hs-canvas" style={{ aspectRatio: `${W} / ${H}` }}>
        <div
          className="rz-hs-world"
          style={{ width: W, height: H, transform: `scale(${scale ?? 1})`, visibility: scale === null ? "hidden" : "visible" }}>
          {/* ---- 01 / 02: the field's assets, the rule, the scan ---- */}
          {scenario.assets.map((asset, i) => {
            const pos = docPos(i);
            const flags = flagCount(asset);
            const read = isRead(i);
            const hot = read && flags > 0;
            const isLead = i === leadIndex;
            const dim = phase === 2 && !isLead;
            return (
              <div
                key={asset.id}
                className="rz-hs-doc"
                data-hot={hot}
                data-clean={read && flags === 0}
                style={{
                  left: pos.x,
                  top: pos.y,
                  width: DOC.w,
                  height: DOC.h,
                  opacity: !docsShown ? 0 : dim ? 0.35 : read && flags === 0 ? 0.6 : 1,
                  transform: !docsShown ? "translateY(18px)" : isLead && phase === 2 ? "scale(1.04)" : "none",
                  ...move(phase <= 0 ? 600 : 420, phase === 0 ? 100 + i * 80 : 0),
                }}>
                <div className="rz-hs-doc-head">
                  <span className="rz-hs-kind">{kindMark[asset.kind]}</span>
                  {hot ? (
                    <span className="rz-hs-flag">{`${flags} to fix`}</span>
                  ) : read ? (
                    <span className="rz-hs-ok">
                      <CheckGlyph strokeWidth={3} />
                    </span>
                  ) : null}
                </div>
                <p className="rz-hs-doc-name">{asset.name}</p>
                <span className="rz-hs-bars">
                  <i />
                  <i />
                </span>
              </div>
            );
          })}

          <div
            className="rz-hs-beam"
            style={{ left: 18 + beam * (W - 36), opacity: phase === 1 && beam > 0 && beam < 1 ? 1 : 0 }}
          />

          {/* The rule: a card that lands, then docks as a bar while the scan runs. */}
          <div
            className="rz-hs-rule"
            data-docked={phase >= 1}
            style={{
              left: (phase >= 1 ? RULE_BAR : RULE_BIG).x,
              top: (phase >= 1 ? RULE_BAR : RULE_BIG).y,
              width: (phase >= 1 ? RULE_BAR : RULE_BIG).w,
              height: (phase >= 1 ? RULE_BAR : RULE_BIG).h,
              opacity: phase === 0 || phase === 1 ? 1 : 0,
              transform: phase < 0 ? "translateY(-14px)" : "none",
              ...move(650, phase === 0 ? 500 : 0),
            }}>
            <span className="rz-hs-rule-eyebrow">
              <span className="rz-dot" />
              {scenario.trigger.eyebrow}
            </span>
            <span className="rz-hs-rule-title">{scenario.trigger.title}</span>
            <span className="rz-hs-rule-codes">
              {scenario.trigger.ruleIds.map(id => (
                <span key={id} className="rz-code">
                  {scenario.rules.find(r => r.id === id)?.code}
                </span>
              ))}
            </span>
          </div>

          <div className="rz-hs-counter" style={{ opacity: phase === 1 ? 1 : 0, ...move(400, phase === 1 ? 200 : 0) }}>
            <span className="rz-hs-counter-n rz-grad">{found}</span>
            <span className="rz-hs-counter-l">
              lines to fix
              <br />
              {`across ${s.assets} assets`}
            </span>
          </div>

          {/* ---- 03: the first fix opens out of its asset ---- */}
          <div
            className="rz-hs-fix"
            style={{
              left: fixOpen ? FIX.x : leadPos.x,
              top: fixOpen ? FIX.y : leadPos.y,
              width: fixOpen ? FIX.w : DOC.w,
              height: fixOpen ? FIX.h : DOC.h,
              opacity: fixOpen ? 1 : 0,
              ...move(fixOpen ? 620 : 300),
            }}>
            <div className="rz-hs-fix-inner" style={{ opacity: fixOpen ? 1 : 0, ...move(350, fixOpen ? 300 : 0) }}>
              <div className="rz-hs-row">
                <span className="rz-hs-meta">{`${lead.asset.name} · ${lead.location}`}</span>
                <span className="rz-hs-tag">Rewrite</span>
              </div>
              <span className="rz-hs-label">Was</span>
              <p className="rz-hs-was">
                <span style={{ backgroundSize: fixOpen ? "100% 2px" : "0% 2px", ...move(700, fixOpen ? 600 : 0) }}>
                  {lead.text}
                </span>
              </p>
              <span className="rz-hs-label">Now</span>
              <div className="rz-field" data-state={confirmed ? "confirmed" : "proposed"} data-focus="true">
                <span className="rz-field-tag">
                  {confirmed && <CheckGlyph strokeWidth={3.2} />}
                  {confirmed ? `Updated · ${ruleCodes}` : "Proposed"}
                </span>
                <p className="rz-hs-now-text rz-grad">{lead.fix.after}</p>
              </div>
              <p className="rz-hs-reason">{lead.fix.reason}</p>
              <div className="rz-hs-row rz-hs-actions">
                <span className="rz-hs-btn rz-hs-btn--ghost">View in deck</span>
                <span
                  className={`rz-hs-btn${confirmed ? " rz-hs-btn--done" : ""}`}
                  style={{ width: APPROVE.w, height: APPROVE.h }}>
                  {confirmed ? (
                    <>
                      <CheckGlyph strokeWidth={3} /> Approved
                    </>
                  ) : (
                    "Approve"
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* ---- 04: one change, told to three buyers ---- */}
          <p className="rz-hs-heading" style={{ opacity: phase === 3 ? 1 : 0, ...move(400, phase === 3 ? 150 : 0) }}>
            {steps[3].heading}
          </p>
          {scenario.personas.map((p, i) => {
            const on = phase === 3;
            return (
              <div
                key={p.id}
                className="rz-hs-persona"
                style={{
                  left: DOC.x0 + i * (PERSONA.w + PERSONA.gap),
                  top: PERSONA.y,
                  width: PERSONA.w,
                  height: PERSONA.h,
                  opacity: on ? 1 : 0,
                  transform: on ? "none" : "translateY(16px)",
                  ...move(on ? 600 : 300, on ? 250 + i * 160 : 0),
                }}>
                <span className="rz-hs-persona-name">{p.label}</span>
                <span className="rz-hs-label">Say this</span>
                <p className="rz-hs-say">{firstSentence(p.talkTrack)}</p>
                <span className="rz-hs-rule-line" />
                <span className="rz-hs-label">If they push back</span>
                <p className="rz-hs-small">{`"${firstSentence(p.objections[0].objection)}"`}</p>
                <span className="rz-hs-label">Avoid</span>
                <p className="rz-hs-avoid">
                  <span style={{ backgroundSize: on ? "100% 1.5px" : "0% 1.5px", ...move(500, on ? 1300 + i * 160 : 0) }}>
                    {p.doNotSay}
                  </span>
                </p>
              </div>
            );
          })}

          {/* ---- 05: update every deliverable, four seconds, then done ---- */}
          <div
            className={`rz-hs-cta${phase === 4 && sub === 1 ? " rz-hs-press" : ""}`}
            style={{
              left: BUTTON.x,
              top: BUTTON.y,
              width: BUTTON.w,
              height: BUTTON.h,
              opacity: phase === 4 && sub < 2 ? 1 : 0,
              transform: phase === 4 && sub < 2 ? "none" : "translateY(8px) scale(0.98)",
              ...move(380, phase === 4 && sub === 0 ? 200 : 0),
            }}>
            {steps[4].next}
          </div>

          <div
            className="rz-hs-panel"
            style={{
              left: PANEL.x,
              top: PANEL.y,
              width: PANEL.w,
              height: PANEL.h,
              opacity: phase === 4 && sub >= 2 ? 1 : 0,
              transform: phase === 4 && sub >= 2 ? "none" : "translateY(16px)",
              ...move(phase === 4 && sub >= 2 ? 450 : 300),
            }}>
            <div className="rz-hs-panel-run" style={{ opacity: sub === 3 ? 0 : 1, ...move(300) }}>
              <div className="rz-hs-row">
                <span className="rz-hs-panel-title">{scenario.outcome.update.running}</span>
                <span className="rz-hs-pct">{`${Math.round(runProgress * 100)}%`}</span>
              </div>
              <div className="rz-track" style={{ marginTop: 10, marginBottom: 8 }}>
                <i style={{ transform: `scaleX(${runProgress})` }} />
              </div>
              {runRows.map((row, i) => {
                const st = rowState(i);
                const done = st === "done";
                return (
                  <div key={row.id} className="rz-hs-run-row" data-state={st}>
                    <span className="rz-hs-kind" data-done={done && !row.held} data-held={done && row.held}>
                      {row.mark}
                    </span>
                    <span className="rz-hs-run-name">{row.name}</span>
                    <span className="rz-hs-run-status">
                      {st === "active" && <span className="rz-hs-spin" />}
                      {done && row.held && (
                        <>
                          <ClockGlyph /> Held
                        </>
                      )}
                      {done && !row.held && (
                        <>
                          <CheckGlyph strokeWidth={3} /> {row.version || "Drafted"}
                        </>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="rz-hs-success" style={{ opacity: sub === 3 ? 1 : 0, ...move(400, sub === 3 ? 150 : 0) }}>
              {sub === 3 && (
                <span className="rz-success-mark">
                  <CheckGlyph strokeWidth={2.6} />
                </span>
              )}
              <p className="rz-hs-success-title rz-grad">{scenario.outcome.update.successTitle}</p>
              <p className="rz-hs-small">{`${s.assetsShipped} updated · ${s.assetsHeld} held for legal · note drafted`}</p>
            </div>
          </div>

          {/* The cursor, standing in for the rep driving the desk. */}
          <div className="rz-hs-cursor" style={{ left: cx, top: cy, opacity: phase < 0 ? 0 : 1, ...move(850) }}>
            {clicking && <span key={`${run}-${shownIndex}`} className="rz-hs-ping" />}
            <svg width="20" height="22" viewBox="0 0 20 22">
              <path
                d="M2 1.5v16.2l4.3-4.1 2.9 6.7 3-1.3-2.9-6.6h6.1z"
                fill="#0a0a0b"
                stroke="#fff"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Stepper: doubles as the legend and as a way to scrub the loop. */}
      <div className="rz-hs-steps">
        {steps.map((step, i) => {
          const state = phase > i ? "done" : phase === i ? "active" : "todo";
          return (
            <button
              key={step.label}
              type="button"
              className="rz-hs-step"
              data-state={state}
              onClick={() => jump(i)}
              aria-current={state === "active" ? "step" : undefined}>
              <span className="rz-hs-step-track">
                {state !== "todo" && (
                  <span
                    key={state === "active" ? `${run}-${i}` : "done"}
                    className={state === "active" && !reduced ? "rz-hs-fill" : ""}
                    style={
                      state === "active" && !reduced
                        ? { animationDuration: `${phaseMs(i)}ms`, animationPlayState: visible ? "running" : "paused" }
                        : undefined
                    }
                  />
                )}
              </span>
              <span className="rz-hs-step-n">{String(i + 1).padStart(2, "0")}</span>
              <span className="rz-hs-step-label">{step.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
