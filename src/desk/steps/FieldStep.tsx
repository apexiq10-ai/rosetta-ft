"use client";

import { Fragment, useId, useState } from "react";
import { Card } from "@astryxdesign/core/Card";
import { Divider } from "@astryxdesign/core/Divider";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { useMediaQuery } from "@astryxdesign/core/hooks";
import type { Persona, Scenario } from "@/src/scenario/types";
import { RuleChips } from "../RuleChips";

/** Step 4: one change, told to three buyers, with the pushback they'll give. */
export default function FieldStep({
  scenario,
  personaId,
  onPersonaChange,
}: {
  scenario: Scenario;
  personaId: string;
  onPersonaChange: (id: string) => void;
}) {
  const isNarrow = useMediaQuery("(max-width: 640px)");
  const persona = scenario.personas.find(p => p.id === personaId) ?? scenario.personas[0];

  const rows = [
    { label: "What changed for them", value: persona.whatChanged },
    { label: "Ask this", value: persona.askThis },
    { label: "If they ask about yield", value: persona.ifYield },
  ];

  return (
    <VStack gap={6}>
      <SegmentedControl label="Buyer" value={persona.id} onChange={onPersonaChange} size="lg" layout="fill">
        {scenario.personas.map(p => (
          <SegmentedControlItem key={p.id} value={p.id} label={isNarrow ? p.short : p.label} />
        ))}
      </SegmentedControl>

      {/* Keyed by buyer so the whole brief eases in when the buyer changes. */}
      <div key={persona.id} className="rz-rise">
        <VStack gap={6}>
          <Card padding={6}>
            <VStack gap={4}>
              <span className="rz-quote-mark rz-grad" aria-hidden="true">
                &ldquo;
              </span>
              <p className="rz-say">{persona.talkTrack}</p>
              <Text type="supporting" color="secondary">
                {`To the ${persona.who.charAt(0).toLowerCase()}${persona.who.slice(1)}`}
              </Text>
            </VStack>
          </Card>

          <Card padding={6}>
            <VStack gap={5}>
              {rows.map((row, i) => (
                <Fragment key={row.label}>
                  {i > 0 && <Divider />}
                  <div className="rz-def">
                    <Text type="supporting" color="secondary">
                      {row.label}
                    </Text>
                    <Text type="large" weight="normal" textWrap="pretty">
                      {row.value}
                    </Text>
                  </div>
                </Fragment>
              ))}
              <Divider />
              <div className="rz-def">
                <Text type="supporting" color="secondary">
                  Avoid
                </Text>
                <Text type="large" weight="normal" color="secondary" hasStrikethrough>
                  {persona.doNotSay}
                </Text>
              </div>
            </VStack>
          </Card>

          <Objections scenario={scenario} persona={persona} />

          <HStack gap={2} vAlign="center">
            <Text type="supporting" color="secondary">
              Grounded in
            </Text>
            <RuleChips scenario={scenario} ruleIds={persona.ruleIds} />
          </HStack>
        </VStack>
      </div>
    </VStack>
  );
}

/**
 * Objections as a quiet FAQ, the way Ramp sets them: large questions on
 * hairline rows, a plus that turns to a minus, one open at a time.
 */
function Objections({ scenario, persona }: { scenario: Scenario; persona: Persona }) {
  const baseId = useId();
  const [openId, setOpenId] = useState<string | null>(persona.objections[0]?.id ?? null);

  return (
    <section className="rz-faq-section" aria-labelledby={`${baseId}-h`}>
      <div className="rz-faq-head">
        <h2 id={`${baseId}-h`} className="rz-faq-title">
          Objections you&rsquo;ll hear
        </h2>
        <Text color="secondary">{`${persona.objections.length} prepared for the ${persona.label.toLowerCase()}`}</Text>
      </div>
      <div className="rz-faq">
        {persona.objections.map(o => {
          const open = openId === o.id;
          const panelId = `${baseId}-${o.id}`;
          return (
            <div key={o.id} className="rz-faq-item" data-open={open}>
              <button
                type="button"
                className="rz-faq-q"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenId(open ? null : o.id)}>
                <span>{o.objection}</span>
                <span className="rz-faq-icon" aria-hidden="true">
                  <i />
                  <i />
                </span>
              </button>
              <div id={panelId} className="rz-faq-panel" role="region" aria-label={o.objection} inert={!open}>
                <div className="rz-faq-inner">
                  <p className="rz-faq-a">{o.response}</p>
                  {(o.proof || o.ruleIds.length > 0) && (
                    <div className="rz-faq-meta">
                      {o.proof && (
                        <span>
                          <span className="rz-faq-meta-label">Bring</span>
                          {o.proof}
                        </span>
                      )}
                      <RuleChips scenario={scenario} ruleIds={o.ruleIds} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
