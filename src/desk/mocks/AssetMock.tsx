"use client";

import { Fragment, type ReactNode } from "react";
import type { Asset, AssetLine } from "@/src/scenario/types";
import { CheckGlyph, ClockGlyph } from "../glyphs";

/**
 * Simple, honest mocks of the field's assets: enough of a deck, an email or
 * a battlecard to see where the changed line lands. The changed line renders
 * as a field: dashed while proposed, lime once confirmed, grey while it sits
 * with legal, amber in the "before" view.
 */

export type MockView = "before" | "after";
export type FieldState = "before" | "proposed" | "confirmed" | "legal";

export type MockProps = {
  asset: Asset;
  /** Company name, for the slide wordmark. */
  brand: string;
  view: MockView;
  focusLineId: string;
  approved: ReadonlySet<string>;
  /** Deck only: which slide is on the stage. */
  slideId?: string;
  onSlideChange?: (lineId: string) => void;
};

export function fieldState(line: AssetLine, view: MockView, approved: ReadonlySet<string>): FieldState {
  if (view === "before") return "before";
  if (!approved.has(line.id)) return "proposed";
  return line.fix?.toLegal ? "legal" : "confirmed";
}

const tagCopy: Record<FieldState, string> = {
  before: "Flagged",
  proposed: "Proposed",
  confirmed: "Updated",
  legal: "With legal",
};

/** Renders {{merge_fields}} as tokens, the way an email tool shows them. */
function withMergeFields(text: string): ReactNode {
  return text.split(/(\{\{[^}]+\}\})/g).map((part, i) =>
    /^\{\{.+\}\}$/.test(part) ? (
      <span key={i} className="rz-merge">
        {part.slice(2, -2)}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

function LineText({
  line,
  view,
  approved,
  focusLineId,
  render = t => t,
}: {
  line: AssetLine;
  view: MockView;
  approved: ReadonlySet<string>;
  focusLineId: string;
  render?: (text: string) => ReactNode;
}) {
  if (line.status === "ok" || !line.fix) return <>{render(line.text)}</>;
  const state = fieldState(line, view, approved);
  const text = view === "before" ? line.text : line.fix.after;
  return (
    <div className="rz-field" data-state={state} data-focus={line.id === focusLineId}>
      <span className="rz-field-tag">
        {state === "confirmed" && <CheckGlyph strokeWidth={3.2} />}
        {state === "legal" && <ClockGlyph />}
        {tagCopy[state]}
      </span>
      {/* Keyed so the text fades when the view flips. */}
      <span key={`${line.id}-${view}`} className="rz-field-text rz-fade" style={{ display: "block" }}>
        {render(text)}
      </span>
    </div>
  );
}

function DeckMock({ asset, brand, view, approved, focusLineId, slideId, onSlideChange }: MockProps) {
  const slides = asset.lines;
  const current = slides.find(l => l.id === slideId) ?? slides.find(l => l.id === focusLineId) ?? slides[0];
  const isTitle = current.slide?.layout === "title";
  const shownText = (line: AssetLine) =>
    line.status !== "ok" && line.fix && view === "after" ? line.fix.after : line.text;

  return (
    <>
      <div className="rz-doc">
        {/* Keyed by slide so switching slides fades rather than snaps. */}
        <div key={current.id} className={`rz-slide rz-fade${isTitle ? " rz-slide--title" : ""}`}>
          <div className="rz-slide-top">
            <span className="rz-wordmark">{brand}</span>
            <span>{asset.preview.title}</span>
          </div>
          {isTitle ? (
            <div className="rz-slide-cover">
              <span className="rz-slide-accent" />
              <div className="rz-slide-headline">
                <LineText line={current} view={view} approved={approved} focusLineId={focusLineId} />
              </div>
            </div>
          ) : (
            <div className="rz-slide-body">
              <div className="rz-slide-copy">
                <div className="rz-slide-title">{current.slide?.heading}</div>
                <div className="rz-slide-message">
                  <LineText line={current} view={view} approved={approved} focusLineId={focusLineId} />
                </div>
                <span className="rz-slide-bars">
                  <i />
                  <i />
                </span>
              </div>
              <div className="rz-slide-visual" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </div>
            </div>
          )}
          <div className="rz-slide-bottom">
            <span>Confidential</span>
            <span>{current.location}</span>
          </div>
        </div>
      </div>
      <div className="rz-filmstrip" role="group" aria-label="Slides">
        {slides.map(line => {
          const title = line.slide?.layout === "title";
          return (
            <button
              key={line.id}
              type="button"
              className={`rz-thumb${title ? " rz-thumb--title" : ""}`}
              aria-current={line.id === current.id}
              aria-label={`${line.location}${line.status !== "ok" ? ", changed" : ""}`}
              data-flagged={line.status !== "ok"}
              onClick={() => onSlideChange?.(line.id)}>
              <span className="rz-thumb-label">{line.location}</span>
              {title ? (
                <span className="rz-thumb-text">{shownText(line)}</span>
              ) : (
                <>
                  <span className="rz-thumb-heading">{line.slide?.heading}</span>
                  <span className="rz-thumb-body">{shownText(line)}</span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}

function EmailMock({ asset, view, approved, focusLineId }: MockProps) {
  const p = asset.preview;
  return (
    <div className="rz-doc">
      <dl className="rz-mail-head">
        <dt>From</dt>
        <dd>{p.from}</dd>
        <dt>To</dt>
        <dd>{withMergeFields(p.to ?? "")}</dd>
        <dt>Subject</dt>
        <dd className="rz-mail-subject">{p.subject}</dd>
      </dl>
      <div className="rz-mail-body">
        {p.greeting && <div>{withMergeFields(p.greeting)}</div>}
        {asset.lines.map(line => (
          <LineText
            key={line.id}
            line={line}
            view={view}
            approved={approved}
            focusLineId={focusLineId}
            render={withMergeFields}
          />
        ))}
        {p.signoff && (
          <div>
            {p.signoff.split("\n").map((l, i) => (
              <div key={i}>{withMergeFields(l)}</div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function BattlecardMock({ asset, view, approved, focusLineId }: MockProps) {
  return (
    <div className="rz-doc">
      <div className="rz-card-head">
        {asset.preview.title ?? asset.name}
        <span>{asset.owner}</span>
      </div>
      <div className="rz-sections">
        {asset.lines.map(line => (
          <div key={line.id} className="rz-section">
            <span className="rz-section-label">{line.location}</span>
            <div className="rz-section-text">
              <LineText line={line} view={view} approved={approved} focusLineId={focusLineId} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** "Question? Answer." becomes a bold question over its answer. */
function qa(text: string): ReactNode {
  const at = text.indexOf("? ");
  if (at < 0) return text;
  return (
    <>
      <strong>{text.slice(0, at + 1)}</strong>
      {text.slice(at + 2)}
    </>
  );
}

function FaqMock({ asset, view, approved, focusLineId }: MockProps) {
  return (
    <div className="rz-doc">
      <div className="rz-doc-title">{asset.preview.title ?? asset.name}</div>
      <div className="rz-sections">
        {asset.lines.map(line => (
          <div key={line.id} className="rz-section">
            <span className="rz-section-label">{line.location}</span>
            <div className="rz-section-text">
              <LineText line={line} view={view} approved={approved} focusLineId={focusLineId} render={qa} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AssetMock(props: MockProps) {
  switch (props.asset.kind) {
    case "Deck":
      return <DeckMock {...props} />;
    case "Email":
      return <EmailMock {...props} />;
    case "FAQ":
      return <FaqMock {...props} />;
    default:
      return <BattlecardMock {...props} />;
  }
}
