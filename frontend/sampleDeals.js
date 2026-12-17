import deals from "../data/deals.json";
import acme from "../data/demo_account.json";
import saved from "../backend/cache/demo.json";

export const roles = [
  ["rep", "Sales rep", "Priya Shah", "Deal Advisor"],
  ["manager", "Sales manager", "Rahul Mehta", "Risk Intelligence"],
  ["finance", "Finance lead", "Elena Ortiz", "Overview"],
  ["account", "Account lead", "Maya Chen", "Accounts"],
];

export const tour = [
  [
    "Accounts",
    "Meet Acme",
    "Prepare the briefing to find Rahul’s promise and the CFO’s concern.",
  ],
  [
    "Deal Advisor",
    "Start without memory",
    "Get a recommendation with memory OFF. Notice the evidence count.",
  ],
  [
    "Deal Advisor",
    "Compare the wins",
    "Get the same recommendation with memory ON. Open Finwave’s record.",
  ],
  [
    "Risk Intelligence",
    "Check the risk",
    "Assess the risk of relying on a single contact while Nimbus competes.",
  ],
  [
    "Close & Learn",
    "Record Orbit’s loss",
    "Save the prefilled 19% loss to this demo session.",
  ],
  [
    "Deal Advisor",
    "Ask again",
    "Get a new recommendation. Look for Orbit Finance in the memory panel.",
  ],
  [
    "Memory Explorer",
    "Trace the evidence",
    "Compare the earlier answers and expand Orbit’s record to see the lesson.",
  ],
];

const seed = deals.filter((d) => !d.holdout);
const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
function evidence(deal) {
  return {
    deal_id: deal.deal_id,
    text: [
      "Deal " + deal.deal_id + " at " + deal.account + ".",
      [
        deal.industry,
        deal.competitor,
        deal.outcome,
        deal.discount_pct + "%",
      ].join(" · "),
      deal.num_contacts + " contact(s)",
      deal.concessions?.join(", "),
      deal.reason,
      deal.lesson,
    ]
      .filter(Boolean)
      .join("\n"),
  };
}

export function demoResult(route, input, history) {
  const closed = history
    .filter((r) => r.route === "close")
    .map((r) => r.result);
  const available = [...closed, ...seed];
  if (route === "close") {
    const lesson =
      input.rep_lesson.trim() ||
      (input.outcome === "lost" && Number(input.num_contacts) === 1
        ? "Bring a second stakeholder into the conversation before negotiating price."
        : "Review this " +
          input.outcome +
          " outcome before the next offer: " +
          input.reason);
    return {
      ...input,
      deal_id: "D-" + input.submission_id.replaceAll("-", ""),
      lesson,
      source: "sample",
    };
  }
  const result = (answer, memories = []) => ({
    source: "sample",
    answer,
    memories,
  });
  if (route === "brief") {
    const matches = available.filter((d) => same(d.account, input.account));
    const isAcme = same(input.account, acme.account);
    if (!isAcme && !matches.length) return result(null);
    const records = matches.map(evidence);
    if (isAcme)
      records.unshift({ deal_id: "ACME-HANDOVER", text: acme.history });
    return result(
      {
        summary: isAcme ? acme.history : matches[0].reason,
        promises: isAcme
          ? ["June price review"]
          : matches.flatMap((d) => d.promises || []),
        objections: isAcme
          ? ["Security audit"]
          : matches.flatMap((d) => d.objections),
        preferences: isAcme ? ["Short emails"] : [],
        stakeholders: isAcme
          ? ["Head of Ops (direct contact)", "CFO (via Head of Ops)"]
          : matches.flatMap((d) => d.stakeholders || []),
        open_follow_ups: isAcme ? ["Schedule the June review"] : [],
      },
      records,
    );
  }
  const comparable = available.filter(
    (d) =>
      same(d.industry, input.industry) && same(d.competitor, input.competitor),
  );
  const lost = comparable.filter((d) => d.outcome === "lost");
  if (route === "risk") {
    if (!lost.length) return result(null);
    const single = input.num_contacts === 1 && !input.economic_buyer;
    const similar = lost.slice(0, 4);
    return result(
      {
        risk_level: single ? "high" : "medium",
        why: [
          single
            ? "Only one contact is engaged and the economic buyer is missing."
            : "Review the reasons similar deals were lost.",
          similar[0].account + ": " + similar[0].reason,
        ],
        next_best_action: single
          ? "Ask for an introduction to the budget owner."
          : "Confirm the buyer’s decision criteria before revising the offer.",
        similar_lost_deal_ids: similar.map((d) => d.deal_id),
      },
      similar.map(evidence),
    );
  }
  if (!input.memory_on) return { ...saved.off, source: "sample" };
  const wins = comparable
    .filter((d) => d.outcome === "won")
    .sort((a, b) => a.discount_pct - b.discount_pct);
  const best = wins[0];
  const recent = comparable.find((d) => d.source === "sample");
  const cited = [
    ...new Set(
      [recent, ...wins.slice(0, 4), ...lost.slice(0, 1)].filter(Boolean),
    ),
  ];
  const advice = best
    ? "Start with " +
      best.account +
      "’s winning terms: " +
      best.discount_pct +
      "% off" +
      (best.concessions?.length
        ? " with " + best.concessions.join(" and ")
        : "") +
      "."
    : "No matching win supports a discount yet. Confirm the decision criteria first.";
  return result(
    {
      discount_band: best ? best.discount_pct + "%" : "Unpriced",
      recommended_concessions: best?.concessions || [],
      what_lost: lost.slice(0, 1).map((d) => d.account + ": " + d.reason),
      advice:
        advice + (recent ? " " + recent.account + " — " + recent.lesson : ""),
      confidence: wins.length >= 3 ? "high" : "low",
      supporting_deal_count: cited.length,
      cited_deal_ids: cited.map((d) => d.deal_id),
    },
    cited.map(evidence),
  );
}
