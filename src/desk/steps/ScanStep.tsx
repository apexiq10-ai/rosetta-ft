"use client";

import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Icon } from "@astryxdesign/core/Icon";
import { Spinner } from "@astryxdesign/core/Spinner";
import { HStack, StackItem, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { flagCount, pluralize } from "@/src/scenario/derive";
import type { Asset, Scenario } from "@/src/scenario/types";
import { kindMark } from "../glyphs";
import { useStagedReveal } from "../useStagedReveal";

const SCAN_INTERVAL_MS = 650;

/** Step 2: the sweep. A live count on top, assets resolving below. */
export default function ScanStep({
  scenario,
  isDone,
  onDone,
  onReplay,
}: {
  scenario: Scenario;
  isDone: boolean;
  onDone: () => void;
  onReplay: () => void;
}) {
  const total = scenario.assets.length;
  const shown = useStagedReveal({ total, interval: SCAN_INTERVAL_MS, isDone, onDone });
  const finished = shown >= total;
  const revealed = scenario.assets.slice(0, shown);
  const found = revealed.reduce((n, a) => n + flagCount(a), 0);
  const touched = revealed.filter(a => flagCount(a) > 0).length;

  return (
    <VStack gap={6}>
      <Card padding={6}>
        <VStack gap={6}>
          <div className="rz-stat-pair">
            <div>
              <span className="rz-stat-label">Lines to fix</span>
              <span key={found} className="rz-numeral rz-grad rz-tick">
                {found}
              </span>
            </div>
            <div className="rz-stat-side">
              <span className="rz-stat-label">Assets scanned</span>
              <span className="rz-numeral-sm">
                {shown}
                <span className="rz-numeral-of">/{total}</span>
              </span>
            </div>
          </div>
          <div className="rz-track" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={shown} aria-label="Scan progress">
            <i style={{ transform: `scaleX(${shown / total})`, transition: `transform ${SCAN_INTERVAL_MS}ms linear` }} />
          </div>
          <HStack gap={3} vAlign="center" wrap="wrap">
            <StackItem size="fill">
              <Text color="secondary">
                {finished
                  ? `Found in ${pluralize(touched, "asset")}. ${pluralize(total - touched, "asset")} already clean.`
                  : "Reading every sentence against the new rules and the claims policy."}
              </Text>
            </StackItem>
            {finished && <Button label="Replay" variant="secondary" size="sm" onClick={onReplay} />}
          </HStack>
        </VStack>
      </Card>

      <Card padding={2}>
        <div className="rz-rows">
          {scenario.assets.map((asset, i) => (
            <AssetRow
              key={asset.id}
              asset={asset}
              state={i < shown ? "done" : i === shown ? "scanning" : "queued"}
            />
          ))}
        </div>
      </Card>
    </VStack>
  );
}

function AssetRow({ asset, state }: { asset: Asset; state: "queued" | "scanning" | "done" }) {
  const flags = flagCount(asset);
  const flagged = asset.lines.filter(l => l.status !== "ok");
  const rowState = state === "scanning" ? "active" : state === "done" && flags > 0 ? "flagged" : state;

  return (
    <div className="rz-run-row" data-state={rowState}>
      <span className="rz-kind">{kindMark[asset.kind]}</span>
      <VStack gap={0.5}>
        <Text weight="semibold" color={state === "queued" ? "secondary" : "primary"}>
          {asset.name}
        </Text>
        <Text type="supporting" color="secondary">
          {`${asset.kind} · ${pluralize(asset.lines.length, "line")}`}
        </Text>
      </VStack>
      <span className="rz-run-status">
        {state === "queued" && "Queued"}
        {state === "scanning" && <Spinner size="md" aria-label={`Scanning ${asset.name}`} />}
        {state === "done" &&
          (flags === 0 ? (
            <>
              <Icon icon="success" color="success" size="sm" />
              Clean
            </>
          ) : (
            <span className="rz-pop" style={{ display: "inline-flex" }}>
              <Badge variant="yellow" label={`${flags} to fix`} />
            </span>
          ))}
      </span>

      {state === "done" && flagged.length > 0 && (
        <div className="rz-run-detail rz-rise">
          {flagged.map(line => (
            <div key={line.id} className="rz-quote">
              <Text textWrap="pretty">{line.text}</Text>
              <Text type="supporting" color="secondary">
                {`${line.location} · ${line.status === "blocked" ? "Rewrite" : "Tighten"}`}
              </Text>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
