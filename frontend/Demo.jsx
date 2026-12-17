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
    body: "Six rooms cover the full workflow: Overview, Accounts, Deal Advisor, Risk Intelligence, Close & Learn, and Memory Explorer.",
  },
  {
    page: "Accounts",
    selector: '[data-tour="account-card"]',
    title: "Sample account · Acme Payments",
    body: "Priya inherited a $60,000 fintech deal vs. Nimbus with a 20% discount ask and an open CFO security concern. Click 'Ask Dejavu for advice'.",
  },
  {
    page: "Deal Advisor",
    selector: '[data-tour="advisor-area"]',
    title: "Deal Advisor",
    body: "Acme's request is pre-filled. Click 'Generate deal recommendation' to run Hindsight recall + Groq inference.",
  },
  {
    page: "Deal Advisor",
    selector: '[data-tour="evidence-panel"]',
    title: "Supporting deal evidence",
    body: "Expand any cited deal here. Winning precedents show accepted terms; losing precedents warn where discounts failed.",
  },
  {
    page: "Deal Advisor",
    selector: "#deal-request",
    title: "Memory ON vs. OFF",
    body: "Toggle Hindsight memory OFF and generate again to compare generic advice (0 citations) vs. evidence-backed guidance.",
  },
  {
    page: "Close & Learn",
    selector: "#deal-request",
    title: "Close & Learn",
    body: "Review Orbit Finance's 19% loss and click 'Close deal and save lesson' → 'Confirm & save lesson' to retain it in Hindsight.",
  },
  {
    page: "Memory Explorer",
    selector: '[data-tour="memory-explorer"]',
    title: "Memory Explorer",
    body: "Click 'Search retained deal memories' to inspect Orbit Finance's stored lesson live from Hindsight.",
  },
];

export function SpotlightTour({
  open,
  step,
  ready,
  statusHint,
  onStep,
  onClose,
  onFinish,
}) {
  const [rect, setRect] = useState(null);
  const cardRef = useRef(null);
  const [cardSize, setCardSize] = useState({ width: 350, height: 220 });
  const current = spotlightSteps[step];

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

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
      const top = Math.max(8, r.top - pad);
      const left = Math.max(8, r.left - pad);
      const width = Math.min(window.innerWidth - left - 8, r.width + pad * 2);
      const height = Math.min(window.innerHeight - top - 8, r.height + pad * 2);
      setRect({ top, left, width, height });
      if (cardRef.current) {
        setCardSize({
          width: cardRef.current.offsetWidth || 350,
          height: cardRef.current.offsetHeight || 220,
        });
      }
    };
    measure();
    const el = document.querySelector(current.selector);
    const ro = el && typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    if (ro && el) ro.observe(el);
    const timer = setInterval(measure, 180);
    const onUpdate = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    window.addEventListener("resize", onUpdate);
    window.addEventListener("scroll", onUpdate, { passive: true });
    return () => {
      ro?.disconnect();
      clearInterval(timer);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onUpdate);
      window.removeEventListener("scroll", onUpdate);
    };
  }, [open, step, current, statusHint, ready]);

  if (!open || !current) return null;

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cardW = Math.min(350, vw - 24);
  const cardH = cardSize.height;

  let popoverTop = vh - cardH - 16;
  let popoverLeft = Math.max(12, (vw - cardW) / 2);
  let placement = "below";
  let arrowPos = cardW / 2;

  if (rect) {
    const spaceBelow = vh - (rect.top + rect.height);
    const spaceAbove = rect.top;
    const spaceRight = vw - (rect.left + rect.width);
    const spaceLeft = rect.left;

    if (spaceBelow >= cardH + 20) {
      placement = "below";
      popoverTop = rect.top + rect.height + 14;
      popoverLeft = Math.max(16, Math.min(vw - cardW - 16, rect.left));
      arrowPos = Math.max(20, Math.min(cardW - 20, rect.left + rect.width / 2 - popoverLeft));
    } else if (spaceAbove >= cardH + 20) {
      placement = "above";
      popoverTop = rect.top - cardH - 14;
      popoverLeft = Math.max(16, Math.min(vw - cardW - 16, rect.left));
      arrowPos = Math.max(20, Math.min(cardW - 20, rect.left + rect.width / 2 - popoverLeft));
    } else if (spaceRight >= cardW + 32 && vw >= 900) {
      placement = "right";
      popoverLeft = Math.min(vw - cardW - 16, rect.left + rect.width + 16);
      popoverTop = Math.max(16, Math.min(vh - cardH - 16, rect.top + 12));
      arrowPos = Math.max(20, Math.min(cardH - 20, rect.top + 40 - popoverTop));
    } else if (spaceLeft >= cardW + 32 && vw >= 900) {
      placement = "left";
      popoverLeft = Math.max(16, rect.left - cardW - 16);
      popoverTop = Math.max(16, Math.min(vh - cardH - 16, rect.top + 12));
      arrowPos = Math.max(20, Math.min(cardH - 20, rect.top + 40 - popoverTop));
    } else {
      placement = "floating";
      popoverTop = vh - cardH - 16;
      popoverLeft = Math.max(16, vw - cardW - 16);
    }
    popoverLeft = Math.max(16, Math.min(vw - cardW - 16, popoverLeft));
    popoverTop = Math.max(16, Math.min(vh - cardH - 16, popoverTop));
  }

  return (
    <div className="spotlight-layer" role="dialog" aria-modal="false" aria-label="Interactive story tour">
      {rect ? (
        <>
          <div className="spotlight-dim" style={{ top: 0, left: 0, right: 0, height: rect.top }} />
          <div
            className="spotlight-dim"
            style={{ top: rect.top, left: 0, width: rect.left, height: rect.height }}
          />
          <div
            className="spotlight-dim"
            style={{
              top: rect.top,
              left: rect.left + rect.width,
              right: 0,
              height: rect.height,
            }}
          />
          <div
            className="spotlight-dim"
            style={{ top: rect.top + rect.height, left: 0, right: 0, bottom: 0 }}
          />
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
        </>
      ) : (
        <div className="spotlight-dim" style={{ inset: 0 }} />
      )}
      <div
        ref={cardRef}
        className={"spotlight-card " + placement}
        style={{
          top: popoverTop,
          left: popoverLeft,
          width: cardW,
          "--arrow-pos": arrowPos + "px",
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
        {statusHint && (
          <div className={"spotlight-status " + (ready ? "done" : "")}>
            {statusHint}
          </div>
        )}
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
