"use client";

import { useRef, useState } from "react";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { Divider } from "@astryxdesign/core/Divider";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { HStack, StackItem, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { flaggedLines, type FlaggedLine } from "@/src/scenario/derive";
import type { Scenario } from "@/src/scenario/types";
import AssetDialog, { assetNoun } from "../AssetDialog";
import { kindMark } from "../glyphs";
import { RuleChips } from "../RuleChips";
import { useReducedMotion } from "../useReducedMotion";

/** How long an approval holds on screen before the next fix slides in. */
const ADVANCE_MS = 700;
/** Long enough for the asset window to finish closing. */
const WINDOW_EXIT_MS = 320;

/**
 * Step 3: review one fix at a time, the way you'd clear a queue on a phone.
 * Each fix opens into its asset, with the new line shown in place.
 */
export default function FixStep({
  scenario,
  approved,
  onApprove,
  onUndo,
}: {
  scenario: Scenario;
  approved: ReadonlySet<string>;
  onApprove: (lineId: string) => void;
  onUndo: (lineId: string) => void;
}) {
  const reduced = useReducedMotion();
  const flagged = flaggedLines(scenario);
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState<"forward" | "back">("forward");
  const [openId, setOpenId] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const current = flagged[index];
  const done = flagged.filter(f => approved.has(f.id)).length;
  const open = flagged.find(f => f.id === openId);

  const go = (i: number) => {
    window.clearTimeout(timer.current);
    setDir(i >= index ? "forward" : "back");
    setIndex(i);
  };

  const nextOpenAfter = (i: number, extra: string) => {
    const order = [...flagged.slice(i + 1), ...flagged.slice(0, i)];
    return order.find(f => !approved.has(f.id) && f.id !== extra);
  };

  const act = () => {
    const id = current.id;
    onApprove(id);
    const next = nextOpenAfter(index, id);
    if (!next) return;
    // Let the check land, then move on.
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => go(flagged.indexOf(next)), reduced ? 0 : ADVANCE_MS);
  };

  // Approving inside the asset window holds the queue still until the window
  // closes, so the card never changes underneath it.
  const approvedInWindow = useRef<string | null>(null);
  const closeWindow = () => {
    const id = approvedInWindow.current;
    approvedInWindow.current = null;
    setOpenId(null);
    if (!id) return;
    const next = nextOpenAfter(
      flagged.findIndex(f => f.id === id),
      id,
    );
    if (!next) return;
    // Wait for the window's exit animation before swapping the card.
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => go(flagged.indexOf(next)), reduced ? 0 : WINDOW_EXIT_MS);
  };

  return (
    <>
      <VStack gap={6}>
        <HStack gap={3} vAlign="end">
          <StackItem size="fill">
            <span className="rz-count" aria-label={`Fix ${index + 1} of ${flagged.length}`}>
              <span key={index} className="rz-grad rz-tick">
                {index + 1}
              </span>
              <span className="rz-count-of">/{flagged.length}</span>
            </span>
          </StackItem>
          <HStack gap={2} vAlign="center">
            <Text type="supporting" color="secondary" hasTabularNumbers>
              {`${done} of ${flagged.length} reviewed`}
            </Text>
            <IconButton
              label="Previous fix"
              icon={<Icon icon="chevronLeft" />}
              variant="secondary"
              isDisabled={index === 0}
              onClick={() => go(index - 1)}
            />
            <IconButton
              label="Next fix"
              icon={<Icon icon="chevronRight" />}
              variant="secondary"
              isDisabled={index === flagged.length - 1}
              onClick={() => go(index + 1)}
            />
          </HStack>
        </HStack>

        <div key={current.id} className={dir === "forward" ? "rz-step-forward" : "rz-step-back"}>
          <FixCard
            scenario={scenario}
            flag={current}
            isApproved={approved.has(current.id)}
            onAct={act}
            onUndo={() => onUndo(current.id)}
            onOpen={() => setOpenId(current.id)}
          />
        </div>

        <VStack gap={3}>
          <Text type="label" color="secondary">
            The queue
          </Text>
          <Card padding={2}>
            <div className="rz-rows">
              {flagged.map((f, i) => (
                <QueueRow
                  key={f.id}
                  flag={f}
                  isCurrent={i === index}
                  isApproved={approved.has(f.id)}
                  onSelect={() => go(i)}
                />
              ))}
            </div>
          </Card>
        </VStack>
      </VStack>
      {open && (
        <AssetDialog
          key={open.id}
          scenario={scenario}
          flag={open}
          approved={approved}
          isOpen
          onOpenChange={isOpen => !isOpen && closeWindow()}
          onApprove={id => {
            approvedInWindow.current = id;
            onApprove(id);
          }}
        />
      )}
    </>
  );
}

function FixCard({
  scenario,
  flag,
  isApproved,
  onAct,
  onUndo,
  onOpen,
}: {
  scenario: Scenario;
  flag: FlaggedLine;
  isApproved: boolean;
  onAct: () => void;
  onUndo: () => void;
  onOpen: () => void;
}) {
  const toLegal = flag.fix.toLegal;

  return (
    <Card padding={6} elevation="low">
      <VStack gap={6}>
        <HStack gap={2} vAlign="center" wrap="wrap">
          <StackItem size="fill">
            <Text color="secondary">{`${flag.asset.name} · ${flag.location}`}</Text>
          </StackItem>
          <Badge
            variant={flag.status === "blocked" ? "neutral" : "warning"}
            label={flag.status === "blocked" ? "Rewrite" : "Tighten"}
          />
          {toLegal && <Badge variant="yellow" label="Needs legal" />}
        </HStack>

        <VStack gap={2}>
          <Text type="supporting" color="secondary">
            Was
          </Text>
          <Text type="large" weight="normal" color="secondary" hasStrikethrough textWrap="pretty">
            {flag.text}
          </Text>
        </VStack>

        <VStack gap={2}>
          <Text type="supporting" color="secondary">
            Now
          </Text>
          <p className="rz-now rz-grad" data-long={flag.fix.after.length > 80}>
            {flag.fix.after}
          </p>
        </VStack>

        <VStack gap={3}>
          <Text color="secondary" textWrap="pretty">
            {flag.fix.reason}
          </Text>
          <RuleChips scenario={scenario} ruleIds={flag.fix.ruleIds} />
        </VStack>

        <Divider />

        <HStack gap={2} vAlign="center" wrap="wrap">
          <StackItem size="fill">
            <Button
              label={`View in ${assetNoun(flag.asset.kind)}`}
              variant="secondary"
              size="lg"
              onClick={onOpen}
            />
          </StackItem>
          {isApproved ? (
            <HStack gap={2} vAlign="center">
              <span className="rz-pop" style={{ display: "inline-flex" }}>
                <Icon icon="success" color="success" />
              </span>
              <Text weight="semibold">{toLegal ? "Sent to legal" : "Approved"}</Text>
              <Button label="Undo" variant="ghost" onClick={onUndo} />
            </HStack>
          ) : (
            <Button
              label={toLegal ? "Send to legal" : "Approve"}
              variant="primary"
              size="lg"
              onClick={onAct}
            />
          )}
        </HStack>
      </VStack>
    </Card>
  );
}

function QueueRow({
  flag,
  isCurrent,
  isApproved,
  onSelect,
}: {
  flag: FlaggedLine;
  isCurrent: boolean;
  isApproved: boolean;
  onSelect: () => void;
}) {
  return (
    <div data-state={isCurrent ? "active" : undefined}>
      <ClickableCard
        label={`${flag.asset.name}, ${flag.location}`}
        variant={isCurrent ? "muted" : "transparent"}
        padding={0}
        onClick={onSelect}>
        <div className="rz-run-row">
          <span className="rz-kind">{kindMark[flag.asset.kind]}</span>
          <VStack gap={0.5}>
            <Text weight="semibold">{`${flag.asset.name} · ${flag.location}`}</Text>
            <Text type="supporting" color="secondary" maxLines={1}>
              {flag.fix.after}
            </Text>
          </VStack>
          <span className="rz-run-status" style={{ minWidth: 0 }}>
            {isApproved ? (
              <span key="done" className="rz-pop" style={{ display: "inline-flex" }}>
                <Icon
                  icon="success"
                  color="success"
                  label={flag.fix.toLegal ? "Sent to legal" : "Approved"}
                />
              </span>
            ) : (
              <span className="rz-ring" aria-label="Open" />
            )}
          </span>
        </div>
      </ClickableCard>
    </div>
  );
}
