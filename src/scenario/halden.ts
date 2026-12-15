// ============================================================================
// Scenario: Halden, a composite payment stablecoin issuer.
// A rule on stablecoin yield changes. PMM has to find every place the field
// still says the old thing, fix it, tell each buyer what changed, and ship.
//
// Halden, its product and its policies are invented. The regulatory rules
// cite public reporting on the US GENIUS Act and the OCC's implementing rule,
// and are paraphrased for the demo. Every output is pre-generated.
// ============================================================================

import type { Scenario } from "./types";

export const halden: Scenario = {
  app: {
    name: "Rosetta",
    tagline: "Field messaging, kept current",
    disclaimer:
      "Scripted demo. Halden is a composite company and every output is pre-generated. Rules are paraphrased from public reporting.",
  },

  company: {
    name: "Halden",
    product: "Halden Dollar",
    ticker: "HDOL",
    description:
      "A payment stablecoin sold to bank treasuries, fintech platforms and exchanges.",
    yieldDesk: "Halden Liquidity Fund desk",
  },

  steps: [
    {
      label: "Rule change",
      heading: "A rule moved. The field hasn't.",
      standfirst:
        "The final rule on stablecoin yield is out, and Halden legal has ruled on what it means for us. Somewhere in the deck, the battlecard and last month's emails, reps are still saying the old thing.",
      next: "Scan field content",
    },
    {
      label: "Scan",
      heading: "Every asset the field uses, checked line by line",
      standfirst:
        "Rosetta reads each sentence against the new rules and Halden's claims policy.",
      next: "Review fixes",
    },
    {
      label: "Fix",
      heading: "Seven lines to change",
      standfirst:
        "Each fix keeps the selling point and drops the claim. Two need legal before they ship.",
      next: "Approve and continue",
    },
    {
      label: "Field",
      heading: "What reps say on Monday",
      standfirst:
        "The same change, told three ways. Pick the buyer in front of you.",
      next: "Continue",
    },
    {
      label: "Update",
      heading: "Update deliverables",
      standfirst:
        "Push today's fixes into every asset the field uses. Anything waiting on legal stays held.",
      next: "Update deliverables",
    },
  ],

  sources: [
    {
      id: "s1",
      title: "Stablecoin interest, yield and rewards under the GENIUS Act",
      publisher: "Perkins Coie",
      url: "https://perkinscoie.com/insights/update/stablecoin-interest-yield-and-rewards-occ-proposes-sweeping-regulations-under",
    },
    {
      id: "s2",
      title: "OCC leaves room for stablecoin yield maneuvers in final rule",
      publisher: "American Banker",
      url: "https://www.americanbanker.com/news/occ-leaves-room-for-stablecoin-yield-maneuvers-in-final-rule",
    },
    {
      id: "s3",
      title: "OCC final rule on payment stablecoin issuers",
      publisher: "Global Financial Regulatory Blog",
      url: "https://www.globalfinregblog.com/?p=4459",
    },
    {
      id: "s4",
      title: "Stablecoin rules in the US: who may issue and what backs them",
      publisher: "crypto.news",
      url: "https://crypto.news/us/stablecoins/",
    },
    {
      id: "s5",
      title: "Halden claims policy, v3",
      publisher: "Halden marketing and legal (illustrative)",
    },
    {
      id: "s6",
      title: "Legal memo: field language on yield and rewards",
      publisher: "Halden legal (illustrative)",
    },
  ],

  rules: [
    {
      id: "r1",
      code: "R1",
      kind: "regulation",
      text: "An issuer may not pay holders interest or yield solely for holding, using or retaining a payment stablecoin.",
      sourceId: "s1",
    },
    {
      id: "r2",
      code: "R2",
      kind: "regulation",
      text: "The ban can reach indirect payments through affiliates and partners. The final rule drops the blanket presumption, so each arrangement is judged case by case.",
      sourceId: "s3",
    },
    {
      id: "r3",
      code: "R3",
      kind: "regulation",
      text: "The Act takes effect on January 18, 2027 at the latest.",
      sourceId: "s4",
    },
    {
      id: "p1",
      code: "P1",
      kind: "policy",
      text: "Never compare HDOL to a bank deposit or call it safer than one. Say it is not a deposit and not FDIC insured.",
      sourceId: "s5",
    },
    {
      id: "p2",
      code: "P2",
      kind: "policy",
      text: "Reserves are attested, not audited. Name the latest attestation month.",
      sourceId: "s5",
    },
    {
      id: "p3",
      code: "P3",
      kind: "policy",
      text: "Send yield questions to the Liquidity Fund desk. Never describe a reward funded by Halden.",
      sourceId: "s6",
    },
  ],

  trigger: {
    eyebrow: "Regulatory update",
    title: "Final rule on payment stablecoin yield",
    summary:
      "The yield ban stands, and it can reach rewards paid through partners. Because the final rule judges those arrangements case by case, legal wants every balance-linked reward claim out of the field now.",
    meta: [
      { label: "Applies to", value: "HDOL, all regions selling to US buyers" },
      { label: "Effective", value: "January 18, 2027 at the latest" },
      { label: "Owner", value: "Product marketing, with legal" },
    ],
    ruleIds: ["r1", "r2", "r3"],
    ruling: {
      from: "Halden legal",
      text: "Pause all field language that ties HDOL balances to rewards, yield or interest, including partner programs. The partner rewards program is under review. Until it clears, yield questions go to the Liquidity Fund desk.",
    },
  },

  assets: [
    {
      id: "deck",
      name: "Enterprise pitch deck v4",
      kind: "Deck",
      owner: "Product marketing",
      nextVersion: "v5",
      preview: { title: "Halden Dollar for enterprise treasury" },
      lines: [
        {
          id: "deck-1",
          location: "Slide 2",
          slide: { layout: "title" },
          text: "The dollar that pays you to hold it.",
          status: "blocked",
          fix: {
            after: "Dollars that move after the wires stop.",
            reason:
              "The cover sells holding as the reward, the exact claim the yield ban covers. Lead with what HDOL does that a wire can't.",
            ruleIds: ["r1"],
            toLegal: false,
          },
        },
        {
          id: "deck-2",
          location: "Slide 4",
          slide: { layout: "content", heading: "How settlement works" },
          text: "HDOL settles in minutes, every day of the year, including weekends and bank holidays.",
          status: "ok",
        },
        {
          id: "deck-3",
          location: "Slide 7",
          slide: { layout: "content", heading: "The cost of idle cash" },
          text: "Earn 4% on idle balances while you settle.",
          status: "blocked",
          fix: {
            after:
              "Pre-fund less. Move dollars the moment a payment is due, weekends included, and keep the rest where your policy says.",
            reason:
              "Puts a rate on balances. The honest idle-cash story is that HDOL lets you hold less of it, and slides 4 and 9 already cover speed and redemption.",
            ruleIds: ["r1"],
            toLegal: false,
          },
        },
        {
          id: "deck-4",
          location: "Slide 9",
          slide: { layout: "content", heading: "Getting dollars back" },
          text: "Redeem 1:1 for US dollars on demand through the Halden portal or API.",
          status: "ok",
        },
      ],
    },
    {
      id: "battlecard",
      name: "Bank treasury battlecard",
      kind: "Battlecard",
      owner: "Product marketing",
      nextVersion: "v5",
      preview: { title: "Bank treasury battlecard" },
      lines: [
        {
          id: "bc-1",
          location: "Where we win",
          text: "Win against bank deposits: HDOL pays rewards, deposits don't.",
          status: "blocked",
          fix: {
            after:
              "Against wires: HDOL settles around the clock, through the nights, weekends and holidays when wires don't move.",
            reason:
              "Picks the wrong competitor and the wrong weapon. A deposit isn't what HDOL replaces, a wire is, and rewards are the claim the rule bans.",
            ruleIds: ["r1", "p1"],
            toLegal: false,
          },
        },
        {
          id: "bc-2",
          location: "Proof points",
          text: "Programmable payouts through a single API, with webhooks on every mint and redemption.",
          status: "ok",
        },
        {
          id: "bc-3",
          location: "Landmines",
          text: "Ask which payments stall at the 5pm wire cutoff.",
          status: "ok",
        },
      ],
    },
    {
      id: "email-first",
      name: "Email: treasury first touch",
      kind: "Email",
      owner: "Sales development",
      nextVersion: "v3",
      preview: {
        from: "Halden sales development",
        to: "{{first_name}}, Head of treasury",
        subject: "Payments after 5pm",
        greeting: "Hi {{first_name}},",
        signoff: "Best,\n{{sender_name}}",
      },
      lines: [
        {
          id: "ef-1",
          location: "Opening",
          text: "Your treasury team closes the books at 5pm. Your payments shouldn't have to.",
          status: "ok",
        },
        {
          id: "ef-2",
          location: "Paragraph 2",
          text: "Through our partner rewards program, your treasury earns on every dollar it holds in HDOL.",
          status: "blocked",
          fix: {
            after:
              "HDOL lets your team pay after the cutoff and redeem 1:1 the next morning. Worth 20 minutes to see where it fits in your flows?",
            reason:
              "A cold email shouldn't carry a reward claim at all, and a partner reward is still tied to holding HDOL. Cut it, and spend the paragraph on the ask.",
            ruleIds: ["r2", "p3"],
            toLegal: false,
          },
        },
      ],
    },
    {
      id: "email-followup",
      name: "Email: post-demo follow-up",
      kind: "Email",
      owner: "Account executives",
      nextVersion: "v2",
      preview: {
        from: "Halden account executive",
        to: "{{first_name}}, {{company}}",
        subject: "Sandbox access and next steps",
        greeting: "Hi {{first_name}},",
        signoff: "Thanks again,\n{{sender_name}}",
      },
      lines: [
        {
          id: "efu-1",
          location: "Paragraph 1",
          text: "Thanks for the time today. Here is the sandbox key for your engineers.",
          status: "ok",
        },
        {
          id: "efu-2",
          location: "Paragraph 2",
          text: "HDOL is fully backed and audited.",
          status: "scope",
          fix: {
            after:
              "Every HDOL is backed 1:1 by cash and short-dated US Treasuries, attested monthly by an independent accounting firm. I've attached the November 2026 attestation for your diligence team.",
            reason:
              "Attested is not audited, and a diligence team will ask for the month. In a follow-up, attach the proof instead of asserting it.",
            ruleIds: ["p2"],
            toLegal: false,
          },
        },
      ],
    },
    {
      id: "faq",
      name: "Field FAQ",
      kind: "FAQ",
      owner: "Product marketing",
      nextVersion: "v4",
      preview: { title: "Field FAQ: HDOL basics" },
      lines: [
        {
          id: "faq-1",
          location: "Question 3",
          text: "Is HDOL safer than a bank deposit? Yes. Every token is fully backed, so there's no fractional risk.",
          status: "scope",
          fix: {
            after:
              "Is HDOL a bank deposit? No. HDOL is a payment stablecoin, not a deposit, and it is not FDIC insured. It is redeemable 1:1 and backed by reserves held apart from Halden's own funds.",
            reason:
              "\"Safer than a deposit\" is a comparison the policy rules out and the regulator will read closely. Legal should sign off on the new answer.",
            ruleIds: ["p1"],
            toLegal: true,
          },
        },
        {
          id: "faq-2",
          location: "Question 5",
          text: "Which chains does HDOL run on? Ethereum and Solana today, with more on the roadmap.",
          status: "ok",
        },
      ],
    },
    {
      id: "email-partner",
      name: "Email: exchange partner onboarding",
      kind: "Email",
      owner: "Partnerships",
      nextVersion: "v2",
      preview: {
        from: "Halden partnerships",
        to: "{{first_name}}, Listings",
        subject: "Listing HDOL: onboarding pack",
        greeting: "Hi {{first_name}},",
        signoff: "Talk soon,\n{{sender_name}}",
      },
      lines: [
        {
          id: "ep-1",
          location: "Paragraph 1",
          text: "Offer your users up to 4% APY on HDOL balances, funded by Halden.",
          status: "blocked",
          fix: {
            after:
              "Offer your users instant dollar transfers at any hour, with 1:1 redemption and monthly reserve attestations.",
            reason:
              "A Halden-funded rate paid through a partner is the case the rule looks at most closely. Pulling it changes a live commercial offer, so legal signs off before partners see it.",
            ruleIds: ["r2", "p3"],
            toLegal: true,
          },
        },
        {
          id: "ep-2",
          location: "Paragraph 2",
          text: "Mint and redeem through our API, around the clock.",
          status: "ok",
        },
      ],
    },
    {
      id: "onepager",
      name: "Payments one-pager",
      kind: "One-pager",
      owner: "Product marketing",
      nextVersion: "v2",
      preview: { title: "Pay suppliers in minutes" },
      lines: [
        {
          id: "op-1",
          location: "Headline",
          text: "Pay suppliers in minutes, not days.",
          status: "ok",
        },
        {
          id: "op-2",
          location: "Body",
          text: "Reserves are attested monthly by an independent accounting firm.",
          status: "ok",
        },
      ],
    },
    {
      id: "social",
      name: "Executive LinkedIn template",
      kind: "Social",
      owner: "Communications",
      nextVersion: "v1",
      preview: { title: "Executive LinkedIn template" },
      lines: [
        {
          id: "so-1",
          location: "Post",
          text: "Money should move like messages do. Here's what changed when {{customer}} moved treasury payments onto HDOL.",
          status: "ok",
        },
      ],
    },
  ],

  personas: [
    {
      id: "treasurer",
      label: "Bank treasurer",
      short: "Treasurer",
      who: "Head of treasury at a regional bank",
      whatChanged:
        "Nothing about the product. Everything about how we talk about idle balances.",
      talkTrack:
        "HDOL is how you move dollars, not where you park them. It settles around the clock, redeems 1:1 on demand, and its reserves are attested every month. If yield on idle cash is part of the brief, that's a separate product with its own disclosures, and I'll bring in the team that covers it.",
      askThis:
        "Where does cash sit idle between your cutoffs today, and what does that wait cost you?",
      ifYield:
        "Not on HDOL. An issuer can't pay yield for holding a payment stablecoin, and we don't route one through partners. For yield, our Liquidity Fund desk covers a separate tokenized fund.",
      doNotSay: "\"It beats a deposit.\"",
      ruleIds: ["r1", "p1", "p3"],
      objections: [
        {
          id: "t-o1",
          objection: "Without yield, why would we hold HDOL instead of leaving cash in deposits?",
          response:
            "You shouldn't hold it instead of deposits. Hold what you need to settle. HDOL is for moving dollars when wires are closed, and it redeems 1:1 the moment you're done. Where idle cash sits is your policy's call, and if yield is part of it, the Liquidity Fund desk covers a separate fund.",
          proof: "Payments one-pager: settlement hours and redemption",
          ruleIds: ["r1", "p1", "p3"],
        },
        {
          id: "t-o2",
          objection: "Is it FDIC insured?",
          response:
            "No. HDOL is not a deposit and it isn't FDIC insured. What stands behind it is 1:1 reserves in cash and short-dated Treasuries, held apart from Halden's own funds and attested every month.",
          proof: "Latest monthly attestation (November 2026)",
          ruleIds: ["p1", "p2"],
        },
        {
          id: "t-o3",
          objection: "Our examiners will want proof of the reserves.",
          response:
            "Give them the monthly attestation from an independent accounting firm. It's an attestation, not an audit, and I'd rather say that now than have them find it. The latest covers November 2026.",
          proof: "Attestation report and reserve composition",
          ruleIds: ["p2"],
        },
        {
          id: "t-o4",
          objection: "Another issuer is still offering us rewards on balances.",
          response:
            "Ask who funds the reward and how it's structured once the Act takes effect, by January 18, 2027 at the latest. Partner arrangements are judged case by case, so it's a fair question for any issuer, us included.",
          ruleIds: ["r2", "r3"],
        },
      ],
    },
    {
      id: "fintech",
      label: "Fintech product lead",
      short: "Fintech",
      who: "Head of product at a payouts platform",
      whatChanged:
        "Rewards can't be the feature anymore. Speed and redemption are.",
      talkTrack:
        "Build instant payouts and cross-border transfers on HDOL. Your users get dollars that move at any hour and redeem 1:1, and your finance team gets a monthly attestation it can show an auditor.",
      askThis:
        "Which of your flows still wait on bank rails: payouts, refunds or cross-border?",
      ifYield:
        "Halden doesn't fund rewards on balances. If your program pays anything on balances, your counsel needs to clear it, and I'll loop in ours.",
      doNotSay: "\"Your users earn on their balance.\"",
      ruleIds: ["r2", "p3"],
      objections: [
        {
          id: "f-o1",
          objection: "Our users signed up for the rewards. What do we tell them?",
          response:
            "Tell them what they keep: dollars that move at any hour and redeem 1:1. Halden doesn't fund rewards on balances. If you want to run a program of your own, your counsel needs to clear it first, and I'll connect them with ours.",
          ruleIds: ["r2", "p3"],
        },
        {
          id: "f-o2",
          objection: "Can we pass yield through to users ourselves?",
          response:
            "That's a question for your counsel, not a feature I can sell you. The final rule judges partner arrangements case by case, so it depends on how yours is built.",
          ruleIds: ["r2"],
        },
        {
          id: "f-o3",
          objection: "What actually changes for us on January 18?",
          response:
            "Nothing in the product. The Act takes effect by then at the latest, and the language you're hearing from us today already reflects it, so your launch copy won't need a second rewrite.",
          ruleIds: ["r3"],
        },
        {
          id: "f-o4",
          objection: "Is settlement really instant on weekends?",
          response:
            "Minutes, every day of the year, including weekends and bank holidays. Your engineers can check it themselves in the sandbox today.",
          proof: "Sandbox key and the settlement docs",
          ruleIds: [],
        },
      ],
    },
    {
      id: "exchange",
      label: "Exchange partner",
      short: "Exchange",
      who: "Listings and partnerships lead at an exchange",
      whatChanged:
        "Halden-funded APY offers are off the table while legal reviews the partner program.",
      talkTrack:
        "List HDOL for settlement and liquidity: redemption at par, minting and redemption around the clock, and monthly attestations your compliance team can file. That's the case for listing, and it holds up in diligence.",
      askThis:
        "What does your compliance team need to see before it lists a new stablecoin?",
      ifYield:
        "We aren't funding balance rewards right now. If you run a rewards program of your own, it needs your counsel's sign-off first.",
      doNotSay: "\"Up to 4% APY, funded by Halden.\"",
      ruleIds: ["r2", "p2", "p3"],
      objections: [
        {
          id: "x-o1",
          objection: "Without the 4% APY, why would we list HDOL?",
          response:
            "For settlement and liquidity. It redeems at par, mints and redeems around the clock, and comes with monthly attestations your compliance team can file. That's a listing case your compliance team can sign.",
          proof: "Onboarding pack: API, redemption terms, attestations",
          ruleIds: ["r2", "p2"],
        },
        {
          id: "x-o2",
          objection: "When does the partner program come back?",
          response:
            "Legal is reviewing it, and I won't guess at a date or a rate. When there's a decision, you'll get it from us in writing.",
          ruleIds: ["p3"],
        },
        {
          id: "x-o3",
          objection: "Our compliance team needs the reserve detail before listing.",
          response:
            "Every HDOL is backed 1:1 by cash and short-dated US Treasuries, attested monthly by an independent accounting firm. The latest attestation covers November 2026, and I can send it today.",
          proof: "November 2026 attestation",
          ruleIds: ["p2"],
        },
        {
          id: "x-o4",
          objection: "Other stablecoins still pay partners to list them.",
          response:
            "Some still do. Ask how those arrangements will look once the rule is in force. Partner payments are now judged case by case, and you'll carry that question with them.",
          ruleIds: ["r2", "r3"],
        },
      ],
    },
  ],

  outcome: {
    update: {
      running: "Updating deliverables",
      noteItem: "Enablement note",
      successTitle: "The field is current",
      successBody: "Reps get the new language the next time they open an asset.",
      viewSummary: "See what shipped",
      summaryHeading: "Shipped",
      summaryStandfirst:
        "The note for the field, the new battlecard and what's still with legal.",
    },
    slackChannel: "#field-sales",
    slackNote: [
      "Field update: how we talk about HDOL and yield (effective now)",
      "",
      "What changed: the final rule on stablecoin yield is out. Issuers can't pay holders for holding, and rewards paid through partners get judged case by case. Legal has paused all balance-linked reward language.",
      "",
      "Stop saying: \"earn on idle balances\", \"pays rewards\", \"up to 4% APY\", \"safer than a deposit\", \"audited\".",
      "Say instead: settles around the clock, redeems 1:1 on demand, reserves attested monthly (latest: November 2026).",
      "Asked about yield? Hand off to the Liquidity Fund desk.",
      "",
      "Updated today: pitch deck v5, bank treasury battlecard v5, treasury first-touch and post-demo follow-up emails.",
      "Hold until legal clears: exchange partner onboarding email and FAQ question 3.",
      "",
      "Questions go to #pmm-field.",
    ].join("\n"),
    battlecard: {
      title: "Bank treasury battlecard",
      version: "v5, updated today",
      sections: [
        {
          heading: "Where we win",
          points: [
            "Against wires: HDOL settles around the clock, through the nights, weekends and holidays when wires don't move.",
            "Redemption: 1:1 for US dollars on demand, through the portal or the API.",
            "Proof: reserves attested monthly by an independent accounting firm. Send the November 2026 attestation, don't describe it.",
          ],
        },
        {
          heading: "Landmines",
          points: [
            "Never compare HDOL to a deposit. It is not a deposit and not FDIC insured.",
            "Never put a rate, a reward or an APY next to HDOL balances.",
          ],
        },
        {
          heading: "If they ask about yield",
          points: [
            "\"Not on HDOL. For yield on idle cash, our Liquidity Fund desk covers a separate tokenized fund with its own disclosures.\"",
          ],
        },
      ],
    },
  },
};

export const scenario = halden;
