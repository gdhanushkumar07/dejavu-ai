import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Database,
  FileText,
  Layers3,
  Mail,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Tag,
} from "lucide-react";
import saved from "../backend/cache/demo.json";

const scenes = [
  {
    id: "The problem",
    headline: "Sales teams keep repeating the same mistakes.",
    summary: "Context lives in scattered CRM fields, notes, and inboxes.",
    body: "Buyer objections, pricing negotiations, competitor decisions, stakeholder concerns, and the real reasons deals win or lose are rarely connected when a new rep steps in.",
  },
  {
    id: "Remember",
    headline: "Every deal becomes experience.",
    summary: "Closed deals are retained in Hindsight with facts, tags, and lessons.",
    body: "Instead of letting post-mortems vanish, Dejavu stores each deal’s full context—buyer objections, competitor, final discount, outcome, and takeaway—as structured memory.",
  },
  {
    id: "Recall",
    headline: "Past experience meets a new opportunity.",
    summary: "Hindsight retrieves matching wins, losses, and stakeholder risks.",
    body: "When Acme Payments requests 20% off on a $60,000 deal against Nimbus, Dejavu separates winning precedents from losing ones alongside active stakeholder gaps.",
  },
  {
    id: "Advise",
    headline: "Recommendations backed by experience.",
    summary: "Advice cites real winning precedents and warns against losing patterns.",
    body: "Dejavu synthesizes recalled records into a recommended discount band, required concessions, and verifiable citations—never treating a losing discount as a winning precedent.",
  },
  {
    id: "Learn",
    headline: "Today’s outcome improves tomorrow’s decision.",
    summary: "Closing a deal captures a new lesson for the very next negotiation.",
    body: "Every confirmed outcome is distilled into a reusable lesson in Hindsight so future reps inherit institutional wisdom on day one.",
  },
];

function SceneVisual({ index, previewLearn, setPreviewLearn }) {
  if (index === 0) {
    return (
      <div className="scene-visual fragments" aria-label="Disconnected sales knowledge">
        <div className="fragment-card">
          <FileText size={16} />
          <div>
            <strong>CRM Opportunity</strong>
            <span>Acme Payments · $60,000 · Nimbus · 20% ask</span>
          </div>
        </div>
        <div className="fragment-card">
          <FileText size={16} />
          <div>
            <strong>Departing Rep Note</strong>
            <span>“Promised Rahul a pricing review in June”</span>
          </div>
        </div>
        <div className="fragment-card">
          <Mail size={16} />
          <div>
            <strong>Forwarded Email</strong>
            <span>“CFO asked about security &amp; audit timeline”</span>
          </div>
        </div>
        <div className="fragment-gap">
          <AlertTriangle size={16} />
          <span>
            Missing link: Which discount won vs. Nimbus before? Did 20% off actually save similar deals?
          </span>
        </div>
      </div>
    );
  }

  if (index === 1) {
    return (
      <div className="scene-visual memory-card" aria-label="Retained Hindsight deal record">
        <header>
          <Database size={16} />
          <strong>Hindsight Document · D-0001</strong>
          <span className="tag-badge won">Won</span>
        </header>
        <div className="tag-row">
          <span><Tag size={12} /> industry:fintech</span>
          <span><Tag size={12} /> competitor:nimbus</span>
          <span><Tag size={12} /> outcome:won</span>
        </div>
        <dl className="memory-fields">
          <div><dt>Account</dt><dd>Finwave ($55,000)</dd></div>
          <div><dt>Final discount</dt><dd>9% off · 24-month term</dd></div>
          <div><dt>Objections</dt><dd>Asked for steep year-one cut</dd></div>
          <div><dt>Lesson retained</dt><dd>Trade multi-year commitment for modest discount</dd></div>
        </dl>
      </div>
    );
  }

  if (index === 2) {
    return (
      <div className="scene-visual recall-grid" aria-label="Recalled wins, losses, and stakeholder context">
        <div className="recall-lane win">
          <small><Check size={14} /> Previous win</small>
          <strong>D-0001 · Finwave</strong>
          <p>9% discount · Won with 24-month term against Nimbus.</p>
        </div>
        <div className="recall-lane loss">
          <small><ShieldAlert size={14} /> Previous loss</small>
          <strong>D-0010 · Tidebridge</strong>
          <p>22% discount · Still lost due to Nimbus banking integration.</p>
        </div>
        <div className="recall-lane context">
          <small><AlertTriangle size={14} /> Active Acme signals</small>
          <strong>1 contact engaged · CFO audit pending</strong>
          <p>Head of Ops relayed security concern; economic buyer not yet engaged.</p>
        </div>
      </div>
    );
  }

  if (index === 3) {
    const a = saved.on.answer;
    return (
      <div className="scene-visual advise-card" aria-label="Acme Payments grounded recommendation">
        <div className="advise-top">
          <div>
            <small>Recommended discount</small>
            <strong>{a.discount_band}</strong>
          </div>
          <span className="tag-badge won">
            {a.confidence} confidence · {a.supporting_deal_count} cited wins
          </span>
        </div>
        <p className="advise-why">{a.advice}</p>
        <div className="advise-meta">
          <div>
            <small>Recommended concessions</small>
            <span>{a.recommended_concessions.join(" · ")}</span>
          </div>
          <div>
            <small>Why not 20%+ (loss warning)</small>
            <span>{a.what_lost[0]}</span>
          </div>
        </div>
        <div className="tag-row">
          {a.cited_deal_ids.map((id) => (
            <span key={id}><Layers3 size={12} /> {id}</span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="scene-visual learn-card" aria-label="Continuous learning loop">
      <div className="learn-step">
        <small>Closed deal · Orbit Finance</small>
        <strong>19% discount · Lost to Nimbus (1 contact)</strong>
        <p>Reason: Price cut didn’t overcome single-threaded engagement.</p>
      </div>
      <div className="learn-arrow">
        <button
          type="button"
          className="preview-retain-btn"
          aria-pressed={previewLearn}
          onClick={() => setPreviewLearn((v) => !v)}
        >
          <Sparkles size={14} />
          {previewLearn ? "Lesson retained in Hindsight ✓" : "Preview lesson retention →"}
        </button>
      </div>
      <div className={"learn-step result " + (previewLearn ? "active" : "")}>
        <small>Retained &amp; ready for next recall</small>
        <strong>
          {previewLearn
            ? "New lesson: Engage economic buyer before offering >15% vs. Nimbus"
            : "Click above to preview how a close becomes searchable memory"}
        </strong>
        <p>
          {previewLearn
            ? "Next time a rep asks about Acme or another fintech deal, Dejavu cites Orbit Finance automatically."
            : "In the live workspace, confirming a close writes to Hindsight immediately."}
        </p>
      </div>
    </div>
  );
}

export default function DealStory() {
  const root = useRef(null);
  const [active, setActive] = useState(0);
  const [previewLearn, setPreviewLearn] = useState(true);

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

  return (
    <section
      className="chapter narrative"
      id="how"
      ref={root}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") goToScene(active + 1);
        if (e.key === "ArrowLeft") goToScene(active - 1);
      }}
    >
      <div className="narrative-rail">
        <span className="section-label">
          The Acme story · 0{active + 1} of 0{scenes.length}
        </span>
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
        <div className="rail-takeaway">
          <small>Scene 0{active + 1} takeaway</small>
          <p>{scenes[active].summary}</p>
        </div>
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
        <a href="/demo?role=rep&tour=1">Skip story and enter interactive demo →</a>
      </div>
      <div className="story-scenes">
        {scenes.map((s, i) => (
          <article
            key={s.id}
            id={"scene-" + i}
            className={i === active ? "is-active" : ""}
          >
            <small>
              Scene 0{i + 1} of 0{scenes.length} · {s.id}
            </small>
            <h3>{s.headline}</h3>
            <p>{s.body}</p>
            <SceneVisual
              index={i}
              previewLearn={previewLearn}
              setPreviewLearn={setPreviewLearn}
            />
            {i === scenes.length - 1 && (
              <div className="story-end-actions">
                <a className="cta" href="/demo?role=rep&tour=1">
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
