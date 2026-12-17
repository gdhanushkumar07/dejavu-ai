import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Play,
  UserRound,
  Users,
  Wallet,
  Building2,
  X,
} from "lucide-react";
import { Brand } from "./Home";
import { roles, tour } from "./sampleDeals";
import "./demo.css";

const icons = [UserRound, Users, Wallet, Building2];

export function DemoAccess({ children }) {
  return (
    <main className="demo-access">
      <section className="demo-art">
        <Brand />
        <div>
          <span className="tz-kicker">The Acme story</span>
          <h1>
            They asked for 20%.
            <br />
            <em>What would you offer?</em>
          </h1>
          <p>
            Follow Priya through a $60,000 negotiation, from the first handover
            to the next deal.
          </p>
        </div>
      </section>
      <section className="demo-options">
        <a href="/">← Back to home</a>
        <div>
          <h2>Explore Dejavu AI</h2>
          <p>Start with a guided spotlight tour or choose a demo account.</p>
          <a className="launch" href="/demo?role=rep&tour=1">
            <Play size={17} />
            Explore interactive demo
            <ArrowRight size={18} />
          </a>
          <div className="divider">Demo accounts</div>
          <div className="demo-roles">
            {roles.map(([id, label, name, page], i) => {
              const Icon = icons[i];
              return (
                <a
                  key={id}
                  href={
                    "/demo?role=" +
                    id +
                    "#" +
                    page.toLowerCase().replaceAll(" ", "-")
                  }
                >
                  <Icon size={20} />
                  <strong>{label}</strong>
                  <small>
                    {name} · {page}
                  </small>
                </a>
              );
            })}
          </div>
          <p className="demo-caption">
            Synthetic deals · No login required. Confirmed demo lessons are
            saved separately from team deals.
          </p>
          {children}
        </div>
      </section>
    </main>
  );
}

const navGuide = [
  ["Overview", "Your sales intelligence home."],
  ["Accounts", "Explore companies and opportunities."],
  ["Deal Advisor", "Generate evidence-backed recommendations."],
  ["Risk Intelligence", "Understand deal risks."],
  ["Close & Learn", "Record deal outcomes and lessons."],
  ["Memory Explorer", "Inspect what Dejavu remembers."],
];

export const spotlightSteps = [
  {
    page: "Overview",
    selector: '[data-tour="nav"]',
    title: "Workspace navigation",
    body: "Move between Overview, Accounts, Deal Advisor, Risk Intelligence, Close & Learn, and Memory Explorer. Every decision flows through these six rooms.",
  },
  {
    page: "Accounts",
    selector: '[data-tour="account-card"]',
    title: "Sample account · Acme Payments",
    body: "Priya inherited a $60,000 fintech opportunity vs. Nimbus with a 20% discount ask, Rahul's June pricing promise, and an open CFO security concern.",
  },
  {
    page: "Deal Advisor",
    selector: "#deal-request",
    title: "Deal Advisor",
    body: "Acme's request is pre-filled here. Generate a recommendation to combine Hindsight deal memory with Groq structured reasoning and citation checks.",
  },
  {
    page: "Deal Advisor",
    selector: "#supporting-evidence",
    title: "Supporting deal evidence",
    body: "Expand cited records in the Memory panel. Winning precedents show the terms buyers accepted; losing precedents warn where discounts alone failed.",
  },
  {
    page: "Deal Advisor",
    selector: '[data-tour="memory-control"]',
    title: "Memory ON vs. OFF",
    body: "Switch Hindsight memory ON and OFF on the same deal to compare evidence-backed advice against generic guidance with zero historical citations.",
  },
  {
    page: "Close & Learn",
    selector: "#deal-request",
    title: "Close & Learn",
    body: "Review Orbit Finance's 19% loss with one contact. Confirm before saving to distill a reusable lesson into your isolated walkthrough memory.",
  },
  {
    page: "Memory Explorer",
    selector: '[data-tour="memory-explorer"]',
    title: "Memory Explorer",
    body: "Search your walkthrough bank to inspect retained lessons, source deals, and outcomes so every future recommendation stays transparent.",
  },
];

export function SpotlightTour({ open, step, onStep, onClose, onFinish }) {
  const [rect, setRect] = useState(null);
  const cardRef = useRef(null);
  const [cardHeight, setCardHeight] = useState(210);
  const current = spotlightSteps[step];

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && step > 0) onStep(step - 1);
      if (e.key === "ArrowRight") {
        if (step < spotlightSteps.length - 1) onStep(step + 1);
        else onFinish();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, step, onClose, onFinish, onStep]);

  useLayoutEffect(() => {
    if (!open || !current) return;
    let raf;
    let scrolled = false;
    const measure = () => {
      const el = document.querySelector(current.selector);
      if (!el) return;
      if (!scrolled) {
        scrolled = true;
        el.scrollIntoView({
          block: "nearest",
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        });
      }
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;
      const pad = 6;
      setRect({
        top: Math.max(8, r.top - pad),
        left: Math.max(8, r.left - pad),
        width: Math.min(window.innerWidth - 16, r.width + pad * 2),
        height: r.height + pad * 2,
      });
      if (cardRef.current) {
        setCardHeight(cardRef.current.offsetHeight || 210);
      }
    };
    measure();
    const timer = setInterval(measure, 120);
    const stopTimer = setTimeout(() => clearInterval(timer), 700);
    const onUpdate = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    window.addEventListener("resize", onUpdate);
    window.addEventListener("scroll", onUpdate, { passive: true });
    return () => {
      clearInterval(timer);
      clearTimeout(stopTimer);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onUpdate);
      window.removeEventListener("scroll", onUpdate);
    };
  }, [open, step, current]);

  if (!open || !current) return null;

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cardW = Math.min(360, vw - 24);

  let popoverTop = vh / 2 - cardHeight / 2;
  let popoverLeft = Math.max(12, (vw - cardW) / 2);
  let placeAbove = false;
  let arrowLeft = cardW / 2;

  if (rect) {
    const spaceBelow = vh - (rect.top + rect.height);
    const spaceAbove = rect.top;
    if (spaceBelow >= cardHeight + 18 || spaceBelow >= spaceAbove) {
      popoverTop = Math.min(vh - cardHeight - 12, rect.top + rect.height + 14);
      placeAbove = false;
    } else {
      popoverTop = Math.max(12, rect.top - cardHeight - 14);
      placeAbove = true;
    }
    const targetCenter = rect.left + rect.width / 2;
    popoverLeft = Math.max(12, Math.min(vw - cardW - 12, rect.left));
    arrowLeft = Math.max(20, Math.min(cardW - 20, targetCenter - popoverLeft));
  }

  return (
    <div className="spotlight-layer" role="dialog" aria-modal="true" aria-label="Interactive story tour">
      <div className="spotlight-clickcatch" onClick={onClose} aria-hidden="true" />
      {rect && (
        <div
          className="spotlight-ring"
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
          }}
          aria-hidden="true"
        />
      )}
      <div
        ref={cardRef}
        className={"spotlight-card " + (placeAbove ? "above" : "below")}
        style={{
          top: popoverTop,
          left: popoverLeft,
          width: cardW,
          "--arrow-left": arrowLeft + "px",
        }}
      >
        <div className="spotlight-head">
          <strong>
            {step + 1} · {current.title}
          </strong>
          <button
            type="button"
            className="spotlight-close"
            aria-label="Close story tour"
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>
        <p>{current.body}</p>
        <div className="spotlight-foot">
          <span>
            {step + 1} of {spotlightSteps.length}
          </span>
          <div>
            <button
              type="button"
              disabled={step === 0}
              onClick={() => onStep(step - 1)}
            >
              Previous
            </button>
            {step < spotlightSteps.length - 1 ? (
              <button
                type="button"
                className="next-btn"
                onClick={() => onStep(step + 1)}
              >
                Next
              </button>
            ) : (
              <button type="button" className="next-btn" onClick={onFinish}>
                Finish
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Guide({
  step,
  progress,
  navigate,
  leave,
  finish,
  restart,
  openTour,
  ready,
  busy,
}) {
  const current = tour[step];
  if (!current)
    return (
      <section className="guide">
        <div>
          <small>Guided workspace</small>
          <h3>
            {progress.finished
              ? "You've experienced how Dejavu remembers, recalls, advises and learns."
              : "Explore at your own pace"}
          </h3>
          <p>
            {progress.finished
              ? "Take your next deal through the same workflow."
              : "Follow Priya’s Acme opportunity to try each tool in context."}
          </p>
        </div>
        <div className="guide-actions">
          {progress.current >= 0 && !progress.finished && (
            <button onClick={() => navigate(progress.current)}>
              Resume guide
            </button>
          )}
          <button className="launch" disabled={busy} onClick={restart}>
            {progress.finished || progress.current >= 0
              ? "Restart guided demo"
              : "Start guided demo"}
          </button>
          <button type="button" onClick={openTour}>
            Spotlight tour
          </button>
          {progress.finished && (
            <>
              <a href="#accounts">Explore another account</a>
              <a href="#deal-advisor">Return to Deal Advisor</a>
              <a href="/signup">Sign up / Continue</a>
            </>
          )}
        </div>
      </section>
    );
  return (
    <section className="guide" aria-label="Guided demo">
      <div>
        <small>
          Step {step + 1} of {tour.length} · {progress.done.length} completed
        </small>
        <h3>{current[1]}</h3>
        <p>{current[2]}</p>
        {step === 0 && (
          <ul className="nav-guide">
            {navGuide.map(([name, desc]) => (
              <li key={name}>
                <strong>{name}:</strong> {desc}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="guide-actions">
        {ready && (
          <button className="launch" disabled={busy} onClick={finish}>
            {current[3]} <ArrowRight size={15} />
          </button>
        )}
        {!ready && (
          <button
            disabled={busy}
            onClick={() => (step < 6 ? navigate(step + 1) : leave())}
          >
            Skip step
          </button>
        )}
        <button type="button" onClick={openTour}>
          Spotlight tour
        </button>
        {step > 0 && (
          <button onClick={() => navigate(step - 1)}>Previous step</button>
        )}
        <button onClick={leave}>Explore independently</button>
      </div>
    </section>
  );
}
