import React from "react";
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
          <p>Start with a guided deal or choose a demo account.</p>
          <a className="launch" href="/demo?role=rep#step-1">
            <Play size={17} />
            Start story mode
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
            Synthetic deals · No login required. Changes stay in this browser
            tab.
          </p>
          {children}
        </div>
      </section>
    </main>
  );
}

export function Guide({ step, profile, exit, needsAction }) {
  const current = tour[step];
  return (
    <section className="guide" aria-label="Demo controls">
      <div>
        <small>
          {profile[2]} · {profile[1]} ·{" "}
          {current ? "Story " + (step + 1) + " of " + tour.length : "Demo mode"}
        </small>
        {current && <h3>{current[1]}</h3>}
        <p>
          {current
            ? current[2]
            : "Synthetic data and local recommendations. Changes stay in this tab."}
        </p>
      </div>
      <div className="guide-actions">
        {step > 0 && <a href={"#step-" + step}>Back</a>}
        {needsAction ? (
          <button className="launch" type="submit" form="deal-request">
            {
              [
                "Prepare briefing",
                "Get general advice",
                "Compare wins",
                "Assess risk",
                "Review and save",
                "Refresh advice",
              ][step]
            }{" "}
            <ArrowRight size={15} />
          </button>
        ) : (
          <a
            className="launch"
            href={
              current
                ? step === tour.length - 1
                  ? "#overview"
                  : "#step-" + (step + 2)
                : "#step-1"
            }
          >
            {current
              ? step === tour.length - 1
                ? "Finish"
                : "Next"
              : "Story mode"}
            <ArrowRight size={15} />
          </a>
        )}
        <button onClick={exit} aria-label="Exit demo">
          <X size={18} />
        </button>
      </div>
    </section>
  );
}
