"use client";

import { useId, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Dialog } from "@astryxdesign/core/Dialog";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { HStack, StackItem, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { useMediaQuery } from "@astryxdesign/core/hooks";
import type { FlaggedLine } from "@/src/scenario/derive";
import type { Scenario } from "@/src/scenario/types";
import AssetMock, { type MockView } from "./mocks/AssetMock";
import { RuleChips } from "./RuleChips";

/** Where a fix lives, in the words a rep would use. */
export function assetNoun(kind: string): string {
  switch (kind) {
    case "Deck":
      return "deck";
    case "Email":
      return "email";
    case "FAQ":
      return "FAQ";
    case "Battlecard":
      return "battlecard";
    default:
      return "asset";
  }
}

/**
 * Opens the asset a fix belongs to, with the changed line in place. Approving
 * here confirms the field in the mock: dashed outline to lime.
 */
export default function AssetDialog({
  scenario,
  flag,
  approved,
  isOpen,
  onOpenChange,
  onApprove,
}: {
  scenario: Scenario;
  flag: FlaggedLine;
  approved: ReadonlySet<string>;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onApprove: (lineId: string) => void;
}) {
  const isNarrow = useMediaQuery("(max-width: 640px)");
  const [view, setView] = useState<MockView>("after");
  const [slideId, setSlideId] = useState(flag.id);
  const titleId = useId();
  const isApproved = approved.has(flag.id);
  const toLegal = flag.fix.toLegal;
  // In a deck you can browse other slides; the actions stay with this fix.
  const shown = flag.asset.lines.find(l => l.id === slideId) ?? flag;
  const isBrowsing = shown.id !== flag.id;

  const approve = () => {
    setView("after");
    setSlideId(flag.id);
    onApprove(flag.id);
  };

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      width={880}
      maxHeight="90dvh"
      variant={isNarrow ? "fullscreen" : "standard"}
      padding={0}
      aria-labelledby={titleId}>
      <div style={{ display: "flex", flexDirection: "column", maxHeight: isNarrow ? "100dvh" : "90dvh" }}>
        <div style={{ padding: "20px 16px 0 24px" }}>
          <HStack gap={3} vAlign="start">
            <StackItem size="fill">
              <VStack gap={1}>
                <h2 id={titleId} className="rz-dialog-title">
                  {flag.asset.name}
                </h2>
                <Text type="supporting" color="secondary">
                  {`${flag.location} · ${flag.asset.owner}`}
                </Text>
              </VStack>
            </StackItem>
            <IconButton label="Close" icon={<Icon icon="close" />} variant="ghost" onClick={() => onOpenChange(false)} />
          </HStack>
        </div>

        <div style={{ padding: "16px 24px" }}>
          <HStack gap={3} vAlign="center" wrap="wrap">
            <StackItem size="fill">
              <Text key={shown.id} type="supporting" color="secondary" textWrap="pretty">
                {shown.fix?.reason ?? `No change on ${shown.location}.`}
              </Text>
            </StackItem>
            <SegmentedControl
              label="Version"
              value={view}
              onChange={v => setView(v as MockView)}
              size="sm">
              <SegmentedControlItem value="before" label="Before" />
              <SegmentedControlItem value="after" label="After" />
            </SegmentedControl>
          </HStack>
        </div>

        <div style={{ overflowY: "auto", flex: "1 1 auto" }}>
          <div className="rz-stage">
            <AssetMock
              asset={flag.asset}
              brand={scenario.company.name}
              view={view}
              focusLineId={flag.id}
              approved={approved}
              slideId={slideId}
              onSlideChange={setSlideId}
            />
          </div>
        </div>

        <div style={{ padding: "16px 24px", borderTop: "1px solid var(--color-border)" }}>
          <HStack gap={3} vAlign="center">
            <StackItem size="fill">
              <RuleChips scenario={scenario} ruleIds={shown.fix?.ruleIds ?? []} />
            </StackItem>
            {isBrowsing ? (
              <Button label={`Back to ${flag.location}`} variant="secondary" onClick={() => setSlideId(flag.id)} />
            ) : isApproved ? (
              <>
                <span className="rz-pop" style={{ display: "inline-flex" }}>
                  <Icon icon="success" color="success" />
                </span>
                <Text weight="semibold">{toLegal ? "Sent to legal" : "Approved"}</Text>
                <Button label="Done" variant="primary" onClick={() => onOpenChange(false)} />
              </>
            ) : (
              <>
                <Button label="Close" variant="secondary" onClick={() => onOpenChange(false)} />
                <Button label={toLegal ? "Send to legal" : "Approve"} variant="primary" onClick={approve} />
              </>
            )}
          </HStack>
        </div>
      </div>
    </Dialog>
  );
}
