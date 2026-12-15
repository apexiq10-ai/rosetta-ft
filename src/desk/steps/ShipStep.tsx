"use client";

import { Fragment } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Divider } from "@astryxdesign/core/Divider";
import { Grid } from "@astryxdesign/core/Grid";
import { Icon } from "@astryxdesign/core/Icon";
import { HStack, StackItem, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { useToast } from "@astryxdesign/core/Toast";
import { flaggedLines, pluralize, stats } from "@/src/scenario/derive";
import type { Scenario } from "@/src/scenario/types";

/** Step 5, after the run: what leaves the building. */
export default function ShipSummary({ scenario }: { scenario: Scenario }) {
  const showToast = useToast();
  const s = stats(scenario);
  const held = flaggedLines(scenario).filter(f => f.fix.toLegal);
  const { outcome } = scenario;
  // The note is plain text with blank-line paragraphs; render it as a message.
  const paragraphs = outcome.slackNote.split("\n\n");

  const copyNote = async () => {
    try {
      await navigator.clipboard.writeText(outcome.slackNote);
      showToast({ body: "Copied the enablement note", uniqueID: "copy-note" });
    } catch {
      showToast({ body: "Couldn't reach the clipboard", uniqueID: "copy-note" });
    }
  };

  return (
    <VStack gap={6}>
      <Grid columns={{ minWidth: 180 }} gap={3}>
        <Card variant="yellow" padding={6}>
          <VStack gap={3}>
            <Text type="supporting">Updated today</Text>
            <span className="rz-numeral-md">{s.assetsShipped}</span>
            <Text>{s.assetsShipped === 1 ? "asset in the field" : "assets in the field"}</Text>
          </VStack>
        </Card>
        <Card padding={6}>
          <VStack gap={3}>
            <Text type="supporting" color="secondary">
              Lines rewritten
            </Text>
            <span className="rz-numeral-md rz-grad">{s.flagged}</span>
            <Text color="secondary">{`across ${pluralize(s.assetsTouched, "asset")}`}</Text>
          </VStack>
        </Card>
        <Card padding={6}>
          <VStack gap={3}>
            <Text type="supporting" color="secondary">
              With legal
            </Text>
            <span className="rz-numeral-md rz-grad">{s.assetsHeld}</span>
            <Text color="secondary">held until cleared</Text>
          </VStack>
        </Card>
      </Grid>

      <VStack gap={3}>
        <Text type="label" color="secondary">
          Enablement note
        </Text>
        <Card padding={6}>
          <VStack gap={5}>
            <HStack gap={3} vAlign="center">
              <span className="rz-avatar" aria-hidden="true">
                {scenario.app.name.charAt(0)}
              </span>
              <StackItem size="fill">
                <VStack gap={0}>
                  <Text weight="semibold">{scenario.app.name}</Text>
                  <Text type="supporting" color="secondary">
                    {`${outcome.slackChannel} · now`}
                  </Text>
                </VStack>
              </StackItem>
            </HStack>
            <VStack gap={3}>
              {paragraphs.map((p, i) => (
                <VStack key={i} gap={1}>
                  {p.split("\n").map((line, j) => (
                    <Text key={j} weight={i === 0 ? "semibold" : "normal"} textWrap="pretty">
                      {line}
                    </Text>
                  ))}
                </VStack>
              ))}
            </VStack>
            <Divider />
            <HStack gap={2} hAlign="end" wrap="wrap">
              <Button label="Copy" variant="secondary" onClick={copyNote} />
              <Button
                label={`Post to ${outcome.slackChannel}`}
                variant="primary"
                onClick={() =>
                  // Demo only: a live build would post through the Slack connector.
                  showToast({
                    body: `Demo: this would post to ${outcome.slackChannel}`,
                    uniqueID: "post-note",
                  })
                }
              />
            </HStack>
          </VStack>
        </Card>
      </VStack>

      <VStack gap={3}>
        <HStack gap={2} vAlign="center">
          <StackItem size="fill">
            <Text type="label" color="secondary">
              {outcome.battlecard.title}
            </Text>
          </StackItem>
          <Text type="supporting" color="secondary">
            {outcome.battlecard.version}
          </Text>
        </HStack>
        <Card padding={6}>
          <VStack gap={5}>
            {outcome.battlecard.sections.map((section, i) => (
              <Fragment key={section.heading}>
                {i > 0 && <Divider />}
                <VStack gap={2}>
                  <Text weight="semibold">{section.heading}</Text>
                  <VStack gap={2}>
                    {section.points.map(point => (
                      <Text key={point} color="secondary" textWrap="pretty">
                        {point}
                      </Text>
                    ))}
                  </VStack>
                </VStack>
              </Fragment>
            ))}
          </VStack>
        </Card>
      </VStack>

      <VStack gap={3}>
        <Text type="label" color="secondary">
          With legal
        </Text>
        <Card padding={2}>
          <VStack gap={0}>
            {held.map((f, i) => (
              <Fragment key={f.id}>
                {i > 0 && <Divider />}
                <HStack gap={3} vAlign="start" padding={4}>
                  <span style={{ paddingTop: 2 }}>
                    <Icon icon="clock" color="secondary" />
                  </span>
                  <VStack gap={0.5}>
                    <Text weight="semibold">{`${f.asset.name} · ${f.location}`}</Text>
                    <Text type="supporting" color="secondary" textWrap="pretty">
                      {f.fix.after}
                    </Text>
                  </VStack>
                </HStack>
              </Fragment>
            ))}
          </VStack>
        </Card>
      </VStack>
    </VStack>
  );
}
