"use client";

import { HStack, StackItem, VStack } from "@astryxdesign/core/Stack";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { Tooltip } from "@astryxdesign/core/Tooltip";
import { ruleById, sourceById } from "@/src/scenario/derive";
import type { Rule, Scenario } from "@/src/scenario/types";

/** A rule code in a fixed-width tag, so whatever follows lines up. */
export function RuleCode({ code }: { code: string }) {
  return <span className="rz-code">{code}</span>;
}

/** Quiet rule codes. Hover or focus shows the rule itself. */
export function RuleChips({ scenario, ruleIds }: { scenario: Scenario; ruleIds: string[] }) {
  if (ruleIds.length === 0) return null;
  return (
    <HStack gap={1} wrap="wrap" vAlign="center">
      {ruleIds.map(id => {
        const rule = ruleById(scenario, id);
        return (
          <Tooltip key={id} content={rule.text}>
            <span className="rz-code" tabIndex={0} aria-label={`${rule.code}: ${rule.text}`}>
              {rule.code}
            </span>
          </Tooltip>
        );
      })}
    </HStack>
  );
}

/** One rule written out in full, with a plain link to where it comes from. */
export function RuleRow({ scenario, rule }: { scenario: Scenario; rule: Rule }) {
  const source = sourceById(scenario, rule.sourceId);
  return (
    <HStack gap={4} vAlign="start">
      <StackItem size="static">
        {/* Nudged to sit on the first line of the rule text. */}
        <span style={{ display: "block", paddingTop: 3 }}>
          <RuleCode code={rule.code} />
        </span>
      </StackItem>
      <StackItem size="fill">
        <VStack gap={2}>
          <Text type="large" weight="normal" textWrap="pretty">
            {rule.text}
          </Text>
          {source.url ? (
            <Link href={source.url} isExternalLink type="supporting" color="secondary">
              {source.publisher}
            </Link>
          ) : (
            <Text type="supporting" color="secondary">
              {source.publisher}
            </Text>
          )}
        </VStack>
      </StackItem>
    </HStack>
  );
}
