"use client";

import { Fragment } from "react";
import { Card } from "@astryxdesign/core/Card";
import { Divider } from "@astryxdesign/core/Divider";
import { Grid } from "@astryxdesign/core/Grid";
import { VStack } from "@astryxdesign/core/Stack";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Theme } from "@astryxdesign/core/theme";
import { themes, defaultThemeSlug } from "@/src/astryx-themes";
import { ruleById } from "@/src/scenario/derive";
import type { Scenario } from "@/src/scenario/types";
import HeroStage from "../HeroStage";
import { RuleRow } from "../RuleChips";

/** Step 1: the change that makes the field's content wrong. */
export default function TriggerStep({ scenario }: { scenario: Scenario }) {
  const { trigger } = scenario;
  const rules = trigger.ruleIds.map(id => ruleById(scenario, id));

  return (
    <VStack gap={6}>
      <HeroStage scenario={scenario} />

      <Card padding={6}>
        <VStack gap={6}>
          <VStack gap={3}>
            <span className="rz-eyebrow">
              <span className="rz-dot" />
              <Text type="supporting" weight="semibold">
                {trigger.eyebrow}
              </Text>
            </span>
            <Heading level={2}>{trigger.title}</Heading>
            <Text type="large" weight="normal" color="secondary" textWrap="pretty">
              {trigger.summary}
            </Text>
          </VStack>
          <Divider />
          <Grid columns={{ minWidth: 160 }} gap={4}>
            {trigger.meta.map(m => (
              <VStack key={m.label} gap={1}>
                <Text type="supporting" color="secondary">
                  {m.label}
                </Text>
                <Text weight="semibold" textWrap="pretty">
                  {m.value}
                </Text>
              </VStack>
            ))}
          </Grid>
        </VStack>
      </Card>

      <VStack gap={3}>
        <Text type="label" color="secondary">
          What the rule says
        </Text>
        <Card padding={6}>
          <VStack gap={5}>
            {rules.map((rule, i) => (
              <Fragment key={rule.id}>
                {i > 0 && <Divider />}
                <RuleRow scenario={scenario} rule={rule} />
              </Fragment>
            ))}
          </VStack>
        </Card>
      </VStack>

      {/* The ruling is the moment the story turns, so it gets the dark tile. */}
      <Theme theme={themes[defaultThemeSlug]} mode="dark">
        <Card padding={6}>
          <VStack gap={3}>
            <Text type="supporting" color="secondary">
              {`${trigger.ruling.from} ruled`}
            </Text>
            <Text type="large" size="2xl" weight="medium" textWrap="pretty">
              {trigger.ruling.text}
            </Text>
          </VStack>
        </Card>
      </Theme>
    </VStack>
  );
}
