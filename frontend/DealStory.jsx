import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import saved from "../backend/cache/demo.json";

const scenes = [
  {
    id: "The problem",
    headline: "Sales teams keep repeating the same mistakes.",
    body: "Buyer objections, pricing negotiations, competitor decisions, stakeholder concerns, and the real reasons deals win or lose end up scattered across call notes, emails, and departing reps.",
    visualTitle: "Disconnected sales knowledge",
    visualValue: "20% off requested",
    visualItems: [
      "CRM field: $60,000 · Competitor: Nimbus (no context)",
      "Rahul's call note: Promised June pricing review",
      "Email thread: CFO raised security & audit concerns",
      "Missing: Past objections & why similar deals won or lost",
    ],
  },
  {
    id: "Remember",
    headline: "Every deal becomes experience.",
    body: "When a deal closes, Dejavu retains the full negotiation context in Hindsight as persistent, structured memory—never just a final dollar amount.",
    visualTitle: "Retained deal · Finwave (D-0001)",
    visualValue: "9% discount · Won",
    visualItems: [
      "Deal info: $55,000 Fintech · vs. Nimbus",
      "Buyer objection: Requested steep year-one discount",
      "Outcome & terms: Won at 9% off with 24-month commitment",
      "Lesson learned: Trade term length for price certainty",
    ],
  },
  {
    id: "Recall",
    headline: "Past experience meets a new opportunity.",
    body: "For Acme Payments ($60,000 vs. Nimbus), Hindsight retrieves matching historical deals and separates winning precedents from losing ones alongside stakeholder context.",
    visualTitle: "Recalled context · Acme Payments",
    visualValue: "Wins vs. Losses",
    visualItems: [
      "Previous win (D-0001 Finwave): 9% off + 24-month term won",
      "Previous loss (D-0010 Tidebridge): 22% off still lost on integration",
      "Objection signal: CFO security audit needs early review",
      "Stakeholder gap: Only Head of Ops engaged so far",
    ],
  },
  {
    id: "Advise",
    headline: "Recommendations backed by experience.",
    body: "Dejavu synthesizes recalled precedents into a grounded discount band, required concessions, and verifiable deal citations—never mistaking a losing discount for a winning precedent.",
    visualTitle: "Acme Payments · Grounded advice",
    visualValue: saved.on.answer.discount_band + " recommended",
    visualItems: [
      "Why: Anchored to 4 cited fintech wins (9%–12% range)",
      "Concession: Require 24-month term & CFO security sign-off",
      "Loss warning: Avoid matching 20%+ cuts that failed to close",
      "Evidence: " + saved.on.memories.length + " verifiable Hindsight records",
    ],
  },
  {
    id: "Learn",
    headline: "Today’s outcome improves tomorrow’s decision.",
    body: "Closing a deal captures its outcome, discount, and AI-distilled lesson into Hindsight so the very next opportunity benefits immediately.",
    visualTitle: "Continuous learning · Orbit Finance",
    visualValue: "19% discount · Retained",
    visualItems: [
      "Closed deal: Orbit Finance · Lost to Nimbus (1 contact)",
      "Stored lesson: Single-threaded deals lose even at 19% off",
      "Next recall: Future fintech deals cite this lesson automatically",
    ],
  },
];

export default function DealStory() {
  const root = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const nodes = [...root.current.querySelectorAll("article")];
    let frame;
    const update = () => {
      const line = innerHeight * 0.48;
      let index = 0;
      nodes.forEach((n, i) => {
        if (n.getBoundingClientRect().top <= line) index = i;
      });
      setActive(index);
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  function goToScene(index) {
    const clamped = Math.max(0, Math.min(scenes.length - 1, index));
    setActive(clamped);
    document.getElementById("scene-" + clamped)?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "start",
    });
  }

  function record(s) {
    return (
      <div className="scene-record">
        <small>{s.visualTitle}</small>
        <strong>{s.visualValue}</strong>
        <ul>
          {s.visualItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <section className="chapter narrative" id="how" ref={root}>
      <div className="narrative-rail">
        <span className="section-label">The Acme story · {active + 1} of {scenes.length}</span>
        <h2>
          From handover
          <br />
          to the next offer.
        </h2>
        <div className="story-progress" aria-hidden="true">
          <div style={{ width: ((active + 1) / scenes.length) * 100 + "%" }} />
        </div>
        <nav aria-label="Story scenes">
          {scenes.map((s, i) => (
            <button
              type="button"
              key={s.id}
              aria-current={i === active ? "step" : undefined}
              onClick={() => goToScene(i)}
            >
              0{i + 1} {s.id}
            </button>
          ))}
        </nav>
        {record(scenes[active])}
        <div className="story-controls">
          <button
            type="button"
            disabled={active === 0}
            onClick={() => goToScene(active - 1)}
          >
            <ArrowLeft size={15} /> Previous
          </button>
          {active < scenes.length - 1 ? (
            <button type="button" onClick={() => goToScene(active + 1)}>
              Next <ArrowRight size={15} />
            </button>
          ) : (
            <button type="button" onClick={() => goToScene(0)}>
              <RotateCcw size={15} /> Replay
            </button>
          )}
        </div>
        <a href="/demo?role=rep">Skip story and enter interactive demo →</a>
      </div>
      <div>
        {scenes.map((s, i) => (
          <article key={s.id} id={"scene-" + i}>
            <small>
              Scene 0{i + 1} of 0{scenes.length} · {s.id}
            </small>
            <h3>{s.headline}</h3>
            <p>{s.body}</p>
            {record(s)}
            {i === scenes.length - 1 && (
              <div className="story-end-actions">
                <a className="cta" href="/demo?role=rep">
                  Explore the interactive demo <ArrowRight size={16} />
                </a>
                <button
                  type="button"
                  className="cta outline"
                  onClick={() => goToScene(0)}
                >
                  <RotateCcw size={15} /> Replay story
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
