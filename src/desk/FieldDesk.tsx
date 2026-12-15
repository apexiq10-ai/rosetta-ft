"use client";

/**
 * Rosetta / Field Desk. One scripted story in five steps:
 * a rule changes, the desk scans field content, proposes fixes, tells each
 * buyer what changed, and updates every deliverable.
 *
 * Look: Ramp meets Apple. A single centred column on Apple's grey canvas,
 * a slim segmented progress bar, large tight headlines with a quiet ink to
 * olive gradient, white cards, and one ink button for the next action. No
 * pills. All content comes from the Scenario prop; this file holds flow state.
 */

import { useRef, useState, type CSSProperties } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Layout, LayoutContent, LayoutFooter, LayoutHeader } from "@astryxdesign/core/Layout";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { HStack, StackItem, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { useMediaQuery } from "@astryxdesign/core/hooks";
import type { Scenario } from "@/src/scenario/types";
import { flaggedLines } from "@/src/scenario/derive";
import TriggerStep from "./steps/TriggerStep";
import ScanStep from "./steps/ScanStep";
import FixStep from "./steps/FixStep";
import FieldStep from "./steps/FieldStep";
import UpdateStep, { type UpdatePhase } from "./steps/UpdateStep";

// Footer end zones share leftover space equally (from the form-wizard
// template), so Back and the primary action hold their edges.
const footerZone: CSSProperties = { flexBasis: 0 };

/** Scroll whichever ancestor actually scrolls back to the top. */
function scrollToTop(node: HTMLElement | null) {
  let el = node?.parentElement ?? null;
  while (el) {
    const { overflowY } = getComputedStyle(el);
    if ((overflowY === "auto" || overflowY === "scroll") && el.scrollHeight > el.clientHeight) {
      el.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    el = el.parentElement;
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

export default function FieldDesk({ scenario }: { scenario: Scenario }) {
  const isNarrow = useMediaQuery("(max-width: 640px)");
  const topRef = useRef<HTMLDivElement | null>(null);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<"forward" | "back">("forward");
  const [scanDone, setScanDone] = useState(false);
  // Bumped on replay so the scan remounts and counts up from zero again.
  const [scanRun, setScanRun] = useState(0);
  const [approved, setApproved] = useState<ReadonlySet<string>>(new Set());
  const [persona, setPersona] = useState(scenario.personas[0].id);
  const [update, setUpdate] = useState<UpdatePhase>("idle");

  const steps = scenario.steps;
  const copy = steps[step];
  const isLast = step === steps.length - 1;
  const updateCopy = scenario.outcome.update;
  const isSummary = isLast && update === "summary";
  const heading = isSummary ? updateCopy.summaryHeading : copy.heading;
  const standfirst = isSummary ? updateCopy.summaryStandfirst : copy.standfirst;
  const isRunning = isLast && update === "running";
  const isNextBlocked = (step === 1 && !scanDone) || isRunning;

  const approve = (lineId: string) => setApproved(prev => new Set(prev).add(lineId));
  const unapprove = (lineId: string) =>
    setApproved(prev => {
      const next = new Set(prev);
      next.delete(lineId);
      return next;
    });
  const approveAll = () => setApproved(new Set(flaggedLines(scenario).map(f => f.id)));

  const goTo = (next: number) => {
    setDir(next > step ? "forward" : "back");
    setStep(next);
    scrollToTop(topRef.current);
  };

  const restart = () => {
    setScanDone(false);
    setScanRun(r => r + 1);
    setApproved(new Set());
    setPersona(scenario.personas[0].id);
    setUpdate("idle");
    goTo(0);
  };

  const goNext = () => {
    if (isNextBlocked) return;
    if (isLast) {
      if (update === "idle") setUpdate("running");
      else if (update === "done") {
        setUpdate("summary");
        scrollToTop(topRef.current);
      } else if (update === "summary") restart();
      return;
    }
    if (step === 2) approveAll();
    goTo(step + 1);
  };

  const goBack = () => {
    if (isLast) setUpdate("idle");
    goTo(step - 1);
  };

  let primaryLabel = copy.next;
  if (isLast && update === "running") primaryLabel = updateCopy.running;
  if (isLast && update === "done") primaryLabel = updateCopy.viewSummary;
  if (isSummary) primaryLabel = "Start over";

  return (
    <Layout
      height="fill"
      contentWidth={720}
      padding={isNarrow ? 4 : 6}
      header={
        <LayoutHeader hasDivider={false}>
          <VStack gap={4}>
            <HStack gap={3} vAlign="center">
              <StackItem size="fill">
                <HStack gap={2} vAlign="center">
                  <Text weight="semibold" size="lg">
                    {scenario.app.name}
                  </Text>
                  {!isNarrow && <Text color="secondary">{scenario.app.tagline}</Text>}
                </HStack>
              </StackItem>
              <Text color="secondary">{`${scenario.company.name} · ${scenario.company.ticker}`}</Text>
            </HStack>
            <VStack gap={2}>
              <HStack gap={1}>
                {steps.map((s, i) => (
                  <StackItem key={s.label} size="fill">
                    <ProgressBar
                      label={`${s.label}${i < step ? ", done" : i === step ? ", current" : ""}`}
                      isLabelHidden
                      value={i <= step ? 100 : 0}
                    />
                  </StackItem>
                ))}
              </HStack>
              <span className="rz-kicker">
                <b>{String(step + 1).padStart(2, "0")}</b>
                {copy.label}
              </span>
            </VStack>
          </VStack>
        </LayoutHeader>
      }
      content={
        <LayoutContent role="main">
          <div ref={topRef} />
          <div key={step} className={dir === "forward" ? "rz-step-forward" : "rz-step-back"}>
            <VStack gap={8}>
              <div key={isSummary ? "summary" : "step"} className={isSummary ? "rz-step-forward" : undefined}>
                <VStack gap={4}>
                  <h1 className="rz-title rz-grad">{heading}</h1>
                  <Text type="large" weight="normal" color="secondary" textWrap="pretty">
                    {standfirst}
                  </Text>
                </VStack>
              </div>
              {step === 0 && <TriggerStep scenario={scenario} />}
              {step === 1 && (
                <ScanStep
                  key={scanRun}
                  scenario={scenario}
                  isDone={scanDone}
                  onDone={() => setScanDone(true)}
                  onReplay={() => {
                    setScanDone(false);
                    setScanRun(r => r + 1);
                  }}
                />
              )}
              {step === 2 && (
                <FixStep scenario={scenario} approved={approved} onApprove={approve} onUndo={unapprove} />
              )}
              {step === 3 && <FieldStep scenario={scenario} personaId={persona} onPersonaChange={setPersona} />}
              {step === 4 && (
                <UpdateStep scenario={scenario} phase={update} onRunComplete={() => setUpdate("done")} />
              )}
              <Text type="supporting" color="secondary" size="xsm" justify="center">
                {scenario.app.disclaimer}
              </Text>
            </VStack>
          </div>
        </LayoutContent>
      }
      footer={
        <LayoutFooter hasDivider={false}>
          <div className="rz-footer">
            <HStack gap={3} vAlign="center">
              <StackItem size="fill" style={footerZone}>
                {step > 0 && !isRunning && <Button label="Back" variant="secondary" size="lg" onClick={goBack} />}
              </StackItem>
              <Button
                label={primaryLabel}
                variant="primary"
                size="lg"
                isLoading={isRunning}
                isDisabled={step === 1 && !scanDone}
                onClick={goNext}
              />
            </HStack>
          </div>
        </LayoutFooter>
      }
    />
  );
}
