import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import gsap from "gsap";
import {
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  Check,
  ChevronRight,
  Database,
  FolderClosed,
  Layers3,
  LayoutDashboard,
  Moon,
  PanelLeft,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
} from "lucide-react";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-600.css";
import "./theme.css";
import "./workspace.css";
import demo from "../data/demo_account.json";
import { Evidence, Field, Segmented, useDarkMode } from "./ui";
import Home from "./Home";
import Backtest from "./Backtest";
import { post } from "./api";
import { DemoAccess, Guide, SpotlightTour, spotlightSteps } from "./Demo";
import { roles, tour } from "./sampleDeals";
const Access = React.lazy(() => import("./Auth"));
const preview = location.pathname === "/demo";
const profile =
  preview &&
  roles.find(([id]) => id === new URLSearchParams(location.search).get("role"));
const sessionKey = profile && "dejavu:demo:" + profile[0];
const progressKey = sessionKey && sessionKey + ":guide-v2";
const freshProgress = () => ({
  session: crypto.randomUUID(),
  submission: crypto.randomUUID(),
  current: -1,
  done: [],
  seen: false,
  finished: false,
  retained: false,
});
function readProgress() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(progressKey));
    if (saved?.session && Array.isArray(saved.done)) return saved;
  } catch {}
  return freshProgress();
}
function exitDemo() {
  location.assign("/login");
}
function readStep() {
  const match = profile && location.hash.match(/^#step-(\d+)$/);
  return match && tour[Number(match[1]) - 1] ? Number(match[1]) - 1 : -1;
}
const pages = [
  ["Overview", LayoutDashboard],
  ["Accounts", Building2],
  ["Deal Advisor", SlidersHorizontal],
  ["Risk Intelligence", ShieldCheck],
  ["Close & Learn", BookOpen],
  ["Memory Explorer", Database],
];
const descriptions = {
  Overview:
    "Start with the Acme opportunity, then follow its evidence through the workspace.",
  Accounts:
    "Open an account to inspect its opportunity, buyer concerns and promises.",
  "Deal Advisor": "Same question, with and without memory.",
  "Risk Intelligence":
    "Compare the number of contacts and access to the budget owner with actual lost deals.",
  "Close & Learn":
    "Review the final terms and save the reason so future advice can draw on this outcome.",
  "Memory Explorer":
    "Inspect saved deal lessons and the historical records cited in this visit.",
};
const { history: handover, ...initialDeal } = demo;
const routes = {
  "Deal Advisor": "advise",
  Accounts: "brief",
  "Risk Intelligence": "risk",
  "Close & Learn": "close",
};
const slug = (name) => name.toLowerCase().replaceAll(" ", "-");
const readPage = () =>
  tour[readStep()]?.[0] ||
  pages.find(([name]) => slug(name) === location.hash.slice(1))?.[0] ||
  "Deal Advisor";
function List({ items }) {
  return (
    items?.length > 0 && (
      <ul>
        {items.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ul>
    )
  );
}

function Answer({ record }) {
  const { route, result } = record;
  const a = result.answer;
  if (route === "close")
    return (
      <article className="response">
        <div className="section-label">
          <Check size={17} />
          {profile
            ? "Retained in the demo Hindsight bank"
            : "Retained in Hindsight"}
        </div>
        <h2>{result.account}</h2>
        <p>{result.lesson}</p>
        <small>{result.deal_id}</small>
      </article>
    );
  if (!a)
    return (
      <p className="notice">
        No matching records were recalled for this request.
      </p>
    );
  return (
    <article className="response">
      <div className="section-label">
        {result.source === "demo_cache"
          ? "Saved example · live service unavailable"
          : "Agent response"}
      </div>
      {route === "advise" && (
        <>
          <h2>
            {a.discount_band} <em>recommended discount</em>
          </h2>
          <span className="pill">
            {a.confidence} confidence · {a.supporting_deal_count} supporting
            deals
          </span>
          <p>{a.advice}</p>
          <h4>Concessions</h4>
          <List items={a.recommended_concessions} />
          {a.what_lost.length > 0 && (
            <>
              <h4>Loss signals</h4>
              <List items={a.what_lost} />
            </>
          )}
        </>
      )}
      {route === "risk" && (
        <>
          <h2>Deal assessment</h2>
          <span className={"pill " + a.risk_level}>{a.risk_level} risk</span>
          <List items={a.why} />
          <h4>Next action</h4>
          <p>{a.next_best_action}</p>
        </>
      )}
      {route === "brief" && (
        <>
          <h2>Account briefing</h2>
          <p>{a.summary}</p>
          {[
            "stakeholders",
            "objections",
            "promises",
            "preferences",
            "open_follow_ups",
          ].map(
            (k) =>
              a[k].length > 0 && (
                <section key={k}>
                  <h4>{k.replaceAll("_", " ")}</h4>
                  <List items={a[k]} />
                </section>
              ),
          )}
        </>
      )}
    </article>
  );
}

function App({ user, logout }) {
  const [progress, setProgress] = useState(readProgress);
  const initialTour = new URLSearchParams(location.search).get("tour") === "1";
  const [welcome, setWelcome] = useState(
    () => profile && !progress.seen && !location.hash && !initialTour,
  );
  const [tourOpen, setTourOpen] = useState(initialTour);
  const [tourStep, setTourStep] = useState(() => Math.max(0, readStep()));
  const [inspected, setInspected] = useState(false);
  const [searched, setSearched] = useState(null);
  const [step, setStep] = useState(readStep);
  const [page, setPage] = useState(readPage),
    [dark, toggleDark] = useDarkMode();
  const [deal, setDeal] = useState(initialDeal),
    [memory, setMemory] = useState(true);
  const [contacts, setContacts] = useState(1),
    [buyer, setBuyer] = useState(false),
    [situation, setSituation] = useState("");
  const [closing, setClosing] = useState({
    account: profile ? "Orbit Finance" : "",
    industry: "fintech",
    competitor: "Nimbus",
    outcome: "lost",
    discount_pct: 19,
    num_contacts: 1,
    reason: profile ? "Lost to Nimbus with only one contact." : "",
    objections: "",
    rep_lesson: "",
  });
  const submission = useRef(progress.submission);
  const [records, setRecords] = useState([]),
    [selected, setSelected] = useState(0),
    [busy, setBusy] = useState(""),
    [error, setError] = useState(null),
    [confirmClose, setConfirmClose] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const surface = useRef(null);
  useEffect(() => {
    if (initialTour && profile && step < 0) navigate(0);
  }, []);
  useEffect(() => {
    if (profile)
      try {
        sessionStorage.setItem(progressKey, JSON.stringify(progress));
      } catch {}
  }, [progress]);
  useEffect(() => {
    if (step < 0) return;
    setDeal(initialDeal);
    setSituation("");
    setMemory(true);

    setBuyer(false);
    setContacts(1);
    setError(null);
    setSelected(0);
    window.scrollTo({
      top: 0,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }, [step]);
  useEffect(() => {
    const change = () => {
      setWelcome(false);
      const destination = readStep();
      setStep(destination);
      if (destination >= 0)
        setProgress((p) => ({ ...p, seen: true, current: destination }));
      setPage(readPage());
      setMobileNav(false);
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useLayoutEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(
      () =>
        gsap.fromTo(
          "[data-reveal]",
          { opacity: 0, y: 7 },
          { opacity: 1, y: 0, duration: 0.28, ease: "power3.out" },
        ),
      surface,
    );
    return () => ctx.revert();
  }, [page]);
  const go = (name) => {
    location.hash = slug(name);
    setMobileNav(false);
  };
  const route = routes[page],
    latest =
      busy === route || (error && error.route === route)
        ? null
        : records.find(
            (r) =>
              r.account ===
                (route === "close" ? closing.account : deal.account) &&
              (step < 0 || r.step === step || (step === 3 && r.step === 2)) &&
              r.route === route &&
              (route !== "advise" || r.mode === memory),
          );
  const update = (key, value) => setDeal((d) => ({ ...d, [key]: value }));
  const changeClose = (key, value) => {
    submission.current = crypto.randomUUID();
    setConfirmClose(false);
    setClosing((d) => ({ ...d, [key]: value }));
  };
  function navigate(index) {
    setProgress((p) => ({ ...p, seen: true, current: index }));
    location.hash = "step-" + (index + 1);
  }
  function handleTourStep(nextIndex) {
    setTourStep(nextIndex);
    if (profile) navigate(nextIndex);
    else go(spotlightSteps[nextIndex].page);
  }
  function openSpotlight() {
    setWelcome(false);
    const matching = Math.max(
      0,
      step >= 0
        ? step
        : spotlightSteps.findIndex((s) => s.page === page),
    );
    handleTourStep(matching);
    setTourOpen(true);
  }
  function restart() {
    const next = freshProgress();
    setProgress(next);
    setRecords([]);
    setInspected(false);
    setSearched(null);
    setWelcome(false);
    setClosing((c) => ({
      ...c,
      account: "Orbit Finance",
      industry: "fintech",
      competitor: "Nimbus",
      discount_pct: 19,
      num_contacts: 1,
      outcome: "lost",
      reason: "Lost to Nimbus with only one contact.",
      rep_lesson: "",
      objections: "",
    }));
    submission.current = next.submission;
    setTourStep(0);
    setTourOpen(true);
    navigate(0);
  }
  function independent() {
    setWelcome(false);
    setProgress((p) => ({ ...p, seen: true }));
    go(page);
  }
  function complete() {
    setProgress((p) => ({
      ...p,
      done: [...new Set([...p.done, step])],
      finished: step === 6,
    }));
    if (step === 6) go("Overview");
    else navigate(step + 1);
  }
  async function searchMemories() {
    setBusy("search");
    setError(null);
    try {
      const result = await post(
        "demo/memories",
        {},
        { "X-Demo-Session": progress.session },
      );
      setSearched(result.memories);
    } catch (err) {
      setError({ route: "search", message: err.message });
    } finally {
      setBusy("");
    }
  }
  async function submit(e, confirmed = false) {
    e?.preventDefault();
    if (busy) return;
    if (route === "close" && !confirmed) {
      setConfirmClose(true);
      return;
    }
    setConfirmClose(false);
    setBusy(route);
    setError(null);
    const payload = {
      ...deal,
      objections: situation.trim() ? [situation.trim()] : [],
      memory_on: memory,
    };
    let input = payload;
    if (route === "brief") input = { account: deal.account };
    if (route === "risk")
      input = {
        ...payload,
        num_contacts: Number(contacts),
        economic_buyer: buyer,
      };
    if (route === "close")
      input = {
        ...closing,
        objections: closing.objections
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        submission_id: submission.current,
      };
    try {
      const path = profile && route === "close" ? "demo/close" : route;
      const headers =
        profile && route === "close"
          ? { "X-Demo-Session": progress.session }
          : profile && route === "advise" && progress.retained
            ? { "X-Recall-Demo": progress.session }
            : {};
      const result = await post(path, input, headers);
      if (profile && route === "close") {
        setProgress((p) => ({ ...p, retained: true }));
        setSearched(null);
      }
      if (profile)
        requestAnimationFrame(() =>
          document.querySelector(".record-label")?.scrollIntoView({
            block: "center",
            behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "instant"
              : "smooth",
          }),
        );
      setRecords((rs) => [
        {
          route,
          context: input,
          step,
          result,
          account: input.account,
          mode: route === "advise" ? memory : true,
          time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
        ...rs.filter(
          (r) => route !== "close" || r.result.deal_id !== result.deal_id,
        ),
      ]);
      setSelected(0);
    } catch (err) {
      setError({ route, message: err.message });
    } finally {
      setBusy("");
    }
  }
  const fields = (obj, update, spec) =>
    spec.map(([key, label, type = "text", extra = {}]) => (
      <Field
        key={key}
        label={label}
        type={type}
        readOnly={step === 4}
        value={obj[key]}
        onChange={(e) => update(key, e.target.value)}
        {...extra}
      />
    ));
  const context = [
    ["account", "Account"],
    ["industry", "Industry"],
    ["deal_size_usd", "Deal value (USD)", "number", { min: 1 }],
    ["competitor", "Competitor"],
    [
      "discount_ask_pct",
      "Discount request (%)",
      "number",
      { min: 0, max: 100, step: "any" },
    ],
  ];
  const canContinue = [
    true,
    true,
    !!latest,
    inspected,
    [true, false].every((mode) =>
      records.some((r) => r.step === 4 && r.mode === mode),
    ),
    !!latest || progress.retained,
    !!searched?.length,
  ][step];
  const observed = records.filter((r) => r.route !== "close");
  return (
    <div className="shell">
      <aside className={mobileNav ? "side open" : "side"}>
        <a className="brand" href="/">
          <Layers3 />
          <span>
            Dejavu <i>AI</i>
          </span>
        </a>
        <div className="side-label">Workspace</div>
        <nav data-tour="nav">
          {pages.map(([name, Icon]) => (
            <a
              key={name}
              href={"#" + slug(name)}
              aria-current={page === name ? "page" : undefined}
              onClick={() => setMobileNav(false)}
            >
              <Icon size={17} />
              {name}
            </a>
          ))}
        </nav>
        <div className="identity">
          <span>
            {user.displayName || user.email}
            <small>
              <button onClick={logout}>
                {profile ? "Exit demo" : "Sign out"}
              </button>
            </small>
          </span>
        </div>
      </aside>
      <main ref={surface}>
        <header className="bar">
          <button
            className="mobile"
            aria-label="Toggle navigation"
            aria-expanded={mobileNav}
            onClick={() => setMobileNav(!mobileNav)}
          >
            <PanelLeft />
          </button>
          <BriefcaseBusiness size={16} /> Sales workspace{" "}
          <ChevronRight size={14} /> <strong>{page}</strong>
          <button
            type="button"
            className="tour-pill"
            onClick={openSpotlight}
          >
            Story tour
          </button>
          <button
            className="theme"
            onClick={toggleDark}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </header>
        <div className="content" data-reveal>
          <header className="heading">
            <div className="section-label">
              <span className="dash" />
              Deal Memory
            </div>
            <h1>{page}</h1>
            <p>{descriptions[page]}</p>
          </header>
          {profile && !tourOpen &&
            (welcome ? (
              <section className="guide">
                <div>
                  <small>Interactive demo · No account required</small>
                  <h2>Welcome to Dejavu.</h2>
                  <p>
                    Let's explore how an AI sales advisor remembers previous
                    deals and uses that experience to recommend better
                    decisions.
                  </p>
                </div>
                <div className="guide-actions">
                  <button className="launch" onClick={restart}>
                    Start guided demo
                  </button>
                  <button onClick={independent}>Explore independently</button>
                  <button onClick={independent}>Skip introduction</button>
                </div>
              </section>
            ) : (
              <Guide
                step={step}
                progress={progress}
                navigate={navigate}
                leave={independent}
                restart={restart}
                openTour={openSpotlight}
                finish={complete}
                busy={!!busy}
                ready={canContinue}
              />
            ))}
          {route && (
            <div className="columns">
              <div data-tour={route === "advise" ? "advisor-area" : undefined}>
                {page === "Accounts" && (
                  <div className="account-history" data-tour="account-card">
                    <h3>Account opportunities</h3>
                    {deal.account === initialDeal.account && (
                      <>
                        <p>$60,000 · Fintech · Nimbus · 20% requested</p>
                        <p>{handover}</p>
                      </>
                    )}
                    <button
                      onClick={() => {
                        if (tourOpen && tourStep === 1) handleTourStep(2);
                        else if (step === 1) complete();
                        else go("Deal Advisor");
                      }}
                    >
                      Ask Dejavu for advice
                    </button>
                    {[
                      ...new Set([
                        initialDeal.account,
                        ...records.map((r) => r.account),
                      ]),
                    ].map((name) => (
                      <button
                        type="button"
                        aria-pressed={deal.account === name}
                        key={name}
                        onClick={() => {
                          const prior = records.find(
                            (r) => r.account === name && r.context?.industry,
                          )?.context;
                          setDeal(
                            name === initialDeal.account
                              ? initialDeal
                              : {
                                  account: name,
                                  industry: prior?.industry || "",
                                  competitor: prior?.competitor || "",
                                  deal_size_usd: prior?.deal_size_usd || "",
                                  discount_ask_pct:
                                    prior?.discount_ask_pct ?? "",
                                },
                          );
                        }}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                )}
                <form
                  id="deal-request"
                  aria-busy={busy === route}
                  onSubmit={submit}
                >
                  <div className="form-title">
                    <span className="icon-box">
                      {route === "close" ? <BookOpen /> : <FolderClosed />}
                    </span>
                    <div>
                      <h2>
                        {
                          {
                            advise: "Deal request",
                            brief: "Account lookup",
                            risk: "Risk assessment",
                            close: "Record outcome",
                          }[route]
                        }
                      </h2>
                      <small>
                        {route === "close"
                          ? "Retain a closed deal and its lesson"
                          : "Current deal context"}
                      </small>
                    </div>
                  </div>
                  <fieldset disabled={Boolean(busy)}>
                    <div className="grid">
                      {route === "close" ? (
                        <>
                          {fields(closing, changeClose, [
                            ["account", "Closed account"],
                            ["industry", "Industry"],
                            ["competitor", "Competitor"],
                            [
                              "discount_pct",
                              "Final discount (%)",
                              "number",
                              { min: 0, max: 100, step: "any" },
                            ],
                            ["num_contacts", "Contacts", "number", { min: 1 }],
                          ])}
                          <label className="field">
                            Outcome
                            <select
                              className="tz-input"
                              value={closing.outcome}
                              onChange={(e) =>
                                changeClose("outcome", e.target.value)
                              }
                            >
                              <option value="won">Won</option>
                              <option value="lost">Lost</option>
                            </select>
                          </label>
                          {fields(closing, changeClose, [
                            ["reason", "Outcome reason"],
                            [
                              "objections",
                              "Objections (optional)",
                              "text",
                              { required: false },
                            ],
                            [
                              "rep_lesson",
                              "Rep lesson (optional)",
                              "text",
                              { required: false },
                            ],
                          ])}
                        </>
                      ) : (
                        fields(
                          deal,
                          update,
                          route === "brief" ? context.slice(0, 1) : context,
                        )
                      )}
                      {route === "risk" && (
                        <>
                          <Field
                            label="Contacts engaged"
                            type="number"
                            min="1"
                            value={contacts}
                            onChange={(e) => setContacts(e.target.value)}
                          />
                          <small className="signal-hint">
                            Single-threaded deals (1 contact) correlate strongly with late-stage losses.
                          </small>
                          <label className="check">
                            <input
                              type="checkbox"
                              checked={buyer}
                              onChange={(e) => setBuyer(e.target.checked)}
                            />{" "}
                            Economic buyer involved
                          </label>
                          <small className="signal-hint">
                            Without budget-owner access, discounts rarely overcome security or priority objections.
                          </small>
                        </>
                      )}
                    </div>
                    {["risk", "advise"].includes(route) && (
                      <label className="field wide">
                        Deal situation <small>Optional</small>
                        <textarea
                          readOnly={step === 4}
                          value={situation}
                          onChange={(e) => setSituation(e.target.value)}
                          placeholder="Add objections or context from the conversation…"
                        />
                      </label>
                    )}
                    {route === "advise" && (
                      <div className="memory-control" data-tour="memory-control">
                        <Layers3 size={19} />
                        <div>
                          <strong>Hindsight memory</strong>
                          <small>
                            {memory
                              ? "Retrieve historical deals from Hindsight"
                              : "Generate guidance without historical retrieval"}
                          </small>
                        </div>
                        <Segmented
                          value={memory}
                          options={[
                            { value: true, label: "ON" },
                            { value: false, label: "OFF" },
                          ]}
                          onChange={setMemory}
                        />
                      </div>
                    )}
                    {confirmClose && route === "close" ? (
                      <div className="confirm-panel" role="region" aria-label="Confirm close and retain lesson">
                        <strong>Confirm before saving to {profile ? "demo memory" : "team memory"}</strong>
                        <p>
                          <b>{closing.account}</b> ({closing.industry} vs. {closing.competitor}) ·{" "}
                          <b>{closing.outcome.toUpperCase()}</b> at <b>{closing.discount_pct}%</b> off ·{" "}
                          {closing.num_contacts} contact(s)
                        </p>
                        <p>Reason: {closing.reason}</p>
                        <p>
                          Dejavu will distill a reusable lesson via Groq and retain it in{" "}
                          {profile
                            ? "your isolated walkthrough bank so future advice can cite it."
                            : "the shared Hindsight sales-team bank."}
                        </p>
                        <div className="guide-actions">
                          <button
                            type="button"
                            className="primary"
                            disabled={Boolean(busy)}
                            onClick={() => submit(null, true)}
                          >
                            Confirm &amp; save lesson <ArrowRight size={16} />
                          </button>
                          <button
                            type="button"
                            disabled={Boolean(busy)}
                            onClick={() => setConfirmClose(false)}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button className="primary" disabled={Boolean(busy)}>
                        {busy === route
                          ? {
                              brief: "Reading account history…",
                              close: "Saving outcome and lesson…",
                              risk: "Comparing losses…",
                              advise: memory
                                ? "Reviewing past deals…"
                                : "Preparing guidance…",
                            }[route]
                          : {
                              advise: "Generate deal recommendation",
                              brief: "Prepare account briefing",
                              risk: "Assess deal risk",
                              close: "Close deal and save lesson",
                            }[route]}
                        <ArrowRight size={16} />
                      </button>
                    )}
                  </fieldset>
                </form>
                {step === 3 && !latest && (
                  <p>
                    Generate the recommendation again to reopen its evidence
                    after refreshing.
                  </p>
                )}
                {error?.route === route && (
                  <p role="alert" className="notice">
                    {error.message}
                  </p>
                )}
                {latest && (
                  <div aria-live="polite" id="recommendation">
                    <small className="record-label">
                      {latest.account} · {latest.time}
                    </small>
                    <Answer record={latest} />
                    {step === 3 && (
                      <a
                        href="#supporting-evidence"
                        onClick={(e) => {
                          e.preventDefault();
                          document
                            .getElementById("supporting-evidence")
                            ?.focus();
                        }}
                      >
                        View supporting deal evidence
                      </a>
                    )}
                    {step >= 2 && canContinue && (
                      <button className="continue-step" onClick={complete}>
                        Continue to {tour[step + 1]?.[1] || "overview"} →
                      </button>
                    )}
                  </div>
                )}
              </div>
              <div
                className="rail"
                id="supporting-evidence"
                tabIndex={-1}
                onToggleCapture={(e) => {
                  if (step === 3 && e.target.open) setInspected(true);
                }}
              >
                <div className="ledger">
                  <div className="ledger-icon">
                    <Layers3 size={35} />
                  </div>
                  <small>ACCOUNT FILE</small>
                  <h2>
                    {(route === "close" ? closing.account : deal.account) ||
                      "New account"}
                  </h2>
                  <p>
                    {route === "close" ? closing.industry : deal.industry}{" "}
                    <span> / </span>{" "}
                    {route === "close" ? closing.competitor : deal.competitor}
                  </p>
                </div>
                {step === 3 && !tourOpen && (
                  <div className="evidence-guide">
                    <small>How to read this evidence</small>
                    <p>
                      <b>Winning precedents</b> show the concessions or terms that closed the deal.{" "}
                      <b>Losing precedents</b> reveal objections that discounts alone did not solve.
                      Expand any record below to inspect its original notes.
                    </p>
                  </div>
                )}
                {step === 3 && !tourOpen && latest && (
                  <button
                    onClick={() =>
                      document
                        .getElementById("recommendation")
                        ?.scrollIntoView({ block: "center" })
                    }
                  >
                    Return to recommendation
                  </button>
                )}
                {route === "close" ? (
                  <section className="lesson-summary">
                    <div className="section-label">Hindsight memory</div>
                    <h3>{latest ? "Lesson retained" : "After the close"}</h3>
                    <p>
                      {latest?.result.lesson ||
                        "Save the outcome and reason together. Future recommendations can cite this lesson for matching deals."}
                    </p>
                  </section>
                ) : (
                  <Evidence
                    memories={latest?.result.memories}
                    mode={route !== "advise" || memory}
                    pending={busy === route && (route !== "advise" || memory)}
                  />
                )}
              </div>
            </div>
          )}
          {step === 4 && (
            <section className="activity">
              <h2>Your comparison</h2>
              {[true, false].map((mode) => {
                const r = records.find((r) => r.step === 4 && r.mode === mode);
                return (
                  <section key={String(mode)}>
                    <h3>Memory {mode ? "ON" : "OFF"}</h3>
                    {r ? (
                      <Answer record={r} />
                    ) : (
                      <p>
                        Select {mode ? "ON" : "OFF"} and generate the
                        recommendation.
                      </p>
                    )}
                  </section>
                );
              })}
            </section>
          )}
          {page === "Memory Explorer" && profile && (
            <section className="activity" data-tour="memory-explorer">
              <h2>Your retained lessons</h2>
              <p>
                {progress.retained
                  ? "Search Hindsight for outcomes saved in this walkthrough."
                  : "Confirm a deal in Close & Learn to search its lesson here."}
              </p>
              {progress.retained ? (
                <button
                  className="primary"
                  disabled={!!busy}
                  onClick={searchMemories}
                >
                  {busy === "search"
                    ? "Searching Hindsight…"
                    : "Search retained deal memories"}
                </button>
              ) : (
                <a href="#close-&-learn">Open Close &amp; Learn</a>
              )}
              {error?.route === "search" && <p role="alert">{error.message}</p>}
              {searched &&
                (searched.length ? (
                  <Evidence memories={searched} />
                ) : (
                  <p>No records returned yet. Retry after indexing.</p>
                ))}
            </section>
          )}
          {page === "Memory Explorer" &&
            !profile &&
            records.some((r) => r.route === "close") && (
              <section className="activity">
                <h2>Confirmed lessons</h2>
                {records
                  .filter((r) => r.route === "close")
                  .map((r) => (
                    <Answer key={r.result.deal_id} record={r} />
                  ))}
              </section>
            )}
          {page === "Memory Explorer" && (
            <div className="columns" data-tour={profile ? undefined : "memory-explorer"}>
              <section className="activity">
                <h2>Answer history</h2>
                {observed.length === 0 ? (
                  <p>
                    Run an account brief, recommendation or risk assessment to
                    inspect its evidence.
                  </p>
                ) : (
                  observed.map((r, i) => (
                    <button
                      className="entry"
                      key={i}
                      aria-pressed={i === selected}
                      onClick={() => setSelected(i)}
                    >
                      <Layers3 size={18} />
                      <span>
                        {r.account}
                        <small>
                          {r.route} · {r.time} · {r.result.memories.length}{" "}
                          records
                        </small>
                      </span>
                      <ChevronRight size={16} />
                    </button>
                  ))
                )}
              </section>
              <Evidence
                memories={observed[selected]?.result.memories}
                mode={observed[selected]?.mode}
              />
            </div>
          )}
          {page === "Overview" && (
            <div className="columns">
              <section className="activity">
                <div className="section-label">Demo account · Priya</div>
                <h2>Acme Payments</h2>
                <p>{handover}</p>
                <button
                  className="primary"
                  onClick={() => {
                    setDeal(initialDeal);
                    setSituation("");
                    go("Deal Advisor");
                  }}
                >
                  Review the offer <ArrowRight size={16} />
                </button>
                {records.some((r) => r.route === "advise") && (
                  <section>
                    <h3>Latest recommendation</h3>
                    <Answer
                      record={records.find((r) => r.route === "advise")}
                    />
                  </section>
                )}
                <Backtest />
                <h2>Workspace activity</h2>
                <small>This session</small>
                {!records.length && (
                  <p>
                    Account briefs, recommendations, risk signals and retained
                    lessons appear here as you work.
                  </p>
                )}
                {records.map((r, i) => (
                  <details key={i}>
                    <summary>
                      {r.account} · {r.route}
                      <small>{r.time}</small>
                    </summary>
                    <Answer record={r} />
                  </details>
                ))}
              </section>
              <section className="activity">
                <h2>Quick actions</h2>
                {pages.slice(1).map(([name, Icon]) => (
                  <button className="entry" key={name} onClick={() => go(name)}>
                    <Icon size={18} />
                    <span>
                      {name}
                      <small>{descriptions[name]}</small>
                    </span>
                    <ArrowRight size={15} />
                  </button>
                ))}
              </section>
            </div>
          )}
        </div>
      </main>
      <SpotlightTour
        open={tourOpen}
        step={tourStep}
        ready={
          [
            true,
            true,
            !!latest,
            inspected,
            [true, false].every((mode) =>
              records.some((r) => r.route === "advise" && r.mode === mode),
            ),
            !!latest || progress.retained,
            !!searched?.length,
          ][tourStep]
        }
        statusHint={
          [
            "",
            "",
            busy === "advise"
              ? "Calling Hindsight + Groq…"
              : latest
                ? "✓ Recommendation generated — click Next to inspect evidence."
                : "Click 'Generate deal recommendation' in the highlighted box.",
            inspected
              ? "✓ Source record inspected — click Next to compare Memory ON/OFF."
              : "Expand any record in the highlighted Memory panel.",
            [true, false].every((mode) =>
              records.some((r) => r.route === "advise" && r.mode === mode),
            )
              ? "✓ Memory ON and OFF compared — click Next to record a close."
              : "Run once with Memory ON, then toggle OFF and generate again.",
            busy === "close"
              ? "Saving outcome & distilling lesson…"
              : progress.retained
                ? "✓ Lesson retained in Hindsight — click Next to inspect it."
                : "Click 'Close deal and save lesson', then confirm.",
            busy === "search"
              ? "Searching Hindsight…"
              : searched?.length
                ? "✓ Retained lesson retrieved — click Finish to complete."
                : progress.retained
                  ? "Click 'Search retained deal memories' in the highlighted box."
                  : "Save a lesson in step 6 first, or click Finish.",
          ][tourStep]
        }
        onStep={handleTourStep}
        onClose={() => setTourOpen(false)}
        onFinish={() => {
          setTourOpen(false);
          if (profile) {
            setProgress((p) => ({
              ...p,
              done: [...new Set([...p.done, 0, 1, 2, 3, 4, 5, 6])],
              finished: true,
            }));
            go("Overview");
          }
        }}
      />
    </div>
  );
}
const protectedPaths = ["/login", "/signup", "/app"];
createRoot(document.getElementById("root")).render(
  preview ? (
    profile ? (
      <App user={{ displayName: profile[2] }} logout={exitDemo} />
    ) : (
      <DemoAccess />
    )
  ) : protectedPaths.includes(location.pathname) ? (
    <React.Suspense fallback={<p role="status">Opening workspace…</p>}>
      <Access>{(user, logout) => <App user={user} logout={logout} />}</Access>
    </React.Suspense>
  ) : (
    <Home />
  ),
);
