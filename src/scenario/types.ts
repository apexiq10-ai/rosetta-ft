// ============================================================================
// Rosetta / Field Desk: scenario types.
// Every string on screen comes from a Scenario object. Swap the scenario file
// (or replace it with a fetch returning the same shape) and no component
// changes. The validator in scripts/validate-scenario.ts enforces the links.
// ============================================================================

/** Where a rule or policy comes from. Real public records carry a url. */
export type Source = {
  id: string;
  title: string;
  publisher: string;
  /** Omitted for illustrative company policy, which has no public record. */
  url?: string;
};

/** A rule the field must follow: a regulation, or the company's own policy. */
export type Rule = {
  id: string;
  /** Short code shown on chips, e.g. "R1" or "P2". */
  code: string;
  kind: "regulation" | "policy";
  text: string;
  sourceId: string;
};

export type Company = {
  name: string;
  product: string;
  ticker: string;
  description: string;
  /** The separate product reps route yield questions to. */
  yieldDesk: string;
};

export type Trigger = {
  eyebrow: string;
  title: string;
  summary: string;
  meta: { label: string; value: string }[];
  /** What the rule says, each point tied to a rule id. */
  ruleIds: string[];
  /** What legal decided for this company in response. */
  ruling: { from: string; text: string };
};

export type LineStatus = "ok" | "blocked" | "scope";

/** A fix the desk proposes for one flagged line. Pre-generated. */
export type Fix = {
  after: string;
  reason: string;
  ruleIds: string[];
  /** True when the line cannot ship until legal clears it. */
  toLegal: boolean;
};

/** Deck lines only: how the slide around the line is laid out. */
export type SlideLayout = {
  /** A cover or section opener, or a content slide with a title. */
  layout: "title" | "content";
  /** The slide's own title, shown above the line on content slides. */
  heading?: string;
};

export type AssetLine = {
  id: string;
  /** Where the line sits in the asset, e.g. "Slide 7" or "Paragraph 2". */
  location: string;
  slide?: SlideLayout;
  text: string;
  status: LineStatus;
  /** Required when status is not "ok". */
  fix?: Fix;
};

/**
 * What a simple mock of the asset needs beyond its lines: the email header,
 * the document title. Shown when a rep opens the asset from a fix.
 */
export type AssetPreview = {
  title?: string;
  from?: string;
  to?: string;
  subject?: string;
  greeting?: string;
  signoff?: string;
};

export type Asset = {
  id: string;
  name: string;
  kind: "Deck" | "Battlecard" | "Email" | "FAQ" | "One-pager" | "Social";
  owner: string;
  /** Version once today's fixes land, e.g. "v5". */
  nextVersion: string;
  preview: AssetPreview;
  lines: AssetLine[];
};

/** A pushback the rep will hear, and the compliant way through it. */
export type Objection = {
  id: string;
  objection: string;
  response: string;
  /** What to put in front of them, drawn from approved material. */
  proof?: string;
  ruleIds: string[];
};

export type Persona = {
  id: string;
  label: string;
  short: string;
  who: string;
  whatChanged: string;
  talkTrack: string;
  askThis: string;
  ifYield: string;
  doNotSay: string;
  ruleIds: string[];
  objections: Objection[];
};

export type BattlecardSection = { heading: string; points: string[] };

/** Copy for the final step's update run and the summary it slides to. */
export type UpdateCopy = {
  running: string;
  noteItem: string;
  successTitle: string;
  successBody: string;
  viewSummary: string;
  summaryHeading: string;
  summaryStandfirst: string;
};

export type Outcome = {
  update: UpdateCopy;
  slackChannel: string;
  slackNote: string;
  battlecard: { title: string; version: string; sections: BattlecardSection[] };
};

export type StepCopy = {
  label: string;
  heading: string;
  standfirst: string;
  /** Label for the footer's primary button on this step. */
  next: string;
};

export type Scenario = {
  app: { name: string; tagline: string; disclaimer: string };
  company: Company;
  steps: [StepCopy, StepCopy, StepCopy, StepCopy, StepCopy];
  sources: Source[];
  rules: Rule[];
  trigger: Trigger;
  assets: Asset[];
  personas: Persona[];
  outcome: Outcome;
};
