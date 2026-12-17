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
import { DemoAccess, Guide } from "./Demo";
import { demoResult, roles, tour } from "./sampleDeals";
const Access = React.lazy(() => import("./Auth"));
const preview = location.pathname === "/demo";
const profile =
  preview &&
  roles.find(([id]) => id === new URLSearchParams(location.search).get("role"));
const sessionKey = profile && "dejavu:demo:" + profile[0];
function readHistory() {
  if (!profile) return [];
  try {
    return JSON.parse(sessionStorage.getItem(sessionKey)) || [];
  } catch {
    return [];
  }
}
function exitDemo() {
  sessionStorage.removeItem(sessionKey);
  location.replace("/login");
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
  Overview: "Recent activity in your sales workspace.",
  Accounts: "Prepare for your next account conversation.",
  "Deal Advisor": "Same question, with and without memory.",
  "Risk Intelligence": "Compare deal signals with past losses.",
  "Close & Learn": "Keep the lesson from a closed deal.",
  "Memory Explorer": "Review the exact evidence behind each answer.",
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
          {profile ? "Saved in this demo tab" : "Retained in Hindsight"}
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
        {profile
          ? "Demo • synthetic example"
          : result.source === "demo_cache"
            ? "Saved demo answer"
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
  const submission = useRef(crypto.randomUUID());
  const [records, setRecords] = useState(readHistory),
    [selected, setSelected] = useState(0),
    [busy, setBusy] = useState(""),
    [error, setError] = useState(null);
  const [mobileNav, setMobileNav] = useState(false);
  const surface = useRef(null);
  useEffect(() => {
    if (profile)
      try {
        sessionStorage.setItem(sessionKey, JSON.stringify(records));
      } catch {}
  }, [records]);
  useEffect(() => {
    if (step < 0) return;
    setDeal(initialDeal);
    setSituation("");
    setMemory(step !== 1);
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
      setStep(readStep());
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
              (step < 0 || r.step === step) &&
              r.route === route &&
              (route !== "advise" || r.mode === memory),
          );
  const update = (key, value) => setDeal((d) => ({ ...d, [key]: value }));
  const changeClose = (key, value) => {
    submission.current = crypto.randomUUID();
    setClosing((d) => ({ ...d, [key]: value }));
  };
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    if (
      route === "close" &&
      !window.confirm(
        "Save the " +
          closing.outcome +
          " outcome for " +
          closing.account +
          " at " +
          closing.discount_pct +
          "% off?",
      )
    )
      return;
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
      const result = profile
        ? demoResult(route, input, records)
        : await post(route, input);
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
        <nav>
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
          {profile && (
            <Guide
              profile={profile}
              step={step}
              needsAction={step >= 0 && step < 6 && !latest}
              exit={logout}
            />
          )}
          {route && (
            <div className="columns">
              <div>
                {page === "Accounts" && (
                  <div className="account-history">
                    <h3>Accounts in this session</h3>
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
                        onClick={() => update("account", name)}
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
                          <label className="check">
                            <input
                              type="checkbox"
                              checked={buyer}
                              onChange={(e) => setBuyer(e.target.checked)}
                            />{" "}
                            Economic buyer involved
                          </label>
                        </>
                      )}
                    </div>
                    {["risk", "advise"].includes(route) && (
                      <label className="field wide">
                        Deal situation <small>Optional</small>
                        <textarea
                          value={situation}
                          onChange={(e) => setSituation(e.target.value)}
                          placeholder="Add objections or context from the conversation…"
                        />
                      </label>
                    )}
                    {route === "advise" && (
                      <div className="memory-control">
                        <Layers3 size={19} />
                        <div>
                          <strong>
                            {profile ? "Demo memory" : "Hindsight memory"}
                          </strong>
                          <small>
                            {memory
                              ? "Use relevant past deals"
                              : "Use general guidance"}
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
                            advise: "Get recommendation",
                            brief: "Prepare briefing",
                            risk: "Assess risk",
                            close: profile
                              ? "Save demo outcome"
                              : "Close & retain lesson",
                          }[route]}
                      <ArrowRight size={16} />
                    </button>
                  </fieldset>
                </form>
                {error?.route === route && (
                  <p role="alert" className="notice">
                    {error.message}
                  </p>
                )}
                {latest && (
                  <div aria-live="polite">
                    <small className="record-label">
                      {latest.account} · {latest.time}
                    </small>
                    <Answer record={latest} />
                    {step >= 0 && step < tour.length - 1 && (
                      <a className="continue-step" href={"#step-" + (step + 2)}>
                        Next · {tour[step + 1][1]} <ArrowRight size={16} />
                      </a>
                    )}
                  </div>
                )}
              </div>
              <div className="rail">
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
                {route === "close" ? (
                  <section className="lesson-summary">
                    <div className="section-label">
                      {profile ? "Demo memory" : "Hindsight memory"}
                    </div>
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
          {page === "Memory Explorer" && (
            <div className="columns">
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
                {pages.slice(1, 5).map(([name, Icon]) => (
                  <button className="entry" key={name} onClick={() => go(name)}>
                    <Icon size={18} />
                    {name}
                    <ArrowRight size={15} />
                  </button>
                ))}
              </section>
            </div>
          )}
        </div>
      </main>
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
