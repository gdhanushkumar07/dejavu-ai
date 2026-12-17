import React from "react";
import {
  ArrowRight,
  Play,
  UserRound,
  Users,
  Wallet,
  Building2,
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
          <p>Start with a guided deal or choose a demo account.</p>
          <a className="launch" href="/demo?role=rep">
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

export function Guide({
  step,
  progress,
  navigate,
  leave,
  finish,
  restart,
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
        {step > 0 && (
          <button onClick={() => navigate(step - 1)}>Previous step</button>
        )}
        <button onClick={leave}>Explore independently</button>
      </div>
    </section>
  );
}
