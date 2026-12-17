import React, { useLayoutEffect, useEffect, useRef, useState } from "react";
import {
  Layers3,
  Menu,
  X,
  ArrowRight,
  ArrowDown,
  Check,
  Minus,
  FileText,
  MessageSquare,
  CalendarDays,
  ShieldCheck,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Evidence, Segmented } from "./ui";
import example from "../backend/cache/demo.json";
import "./story.css";

gsap.registerPlugin(ScrollTrigger);
const links = [
  ["#product", "Product"],
  ["#how", "How it works"],
  ["#memory", "Memory"],
  ["#uses", "Use cases"],
];
export function Brand() {
  return (
    <a className="wordmark" href="/">
      <Layers3 size={29} />
      Dejavu AI
    </a>
  );
}

// Only two cited wins are featured here. The preview below contains all four.
const featured = ["D-0001", "D-0002"].map((id) =>
  example.on.memories.find((m) => m.deal_id === id),
);
export function DealTrace() {
  const [active, setActive] = useState(null);
  return (
    <figure className="trace" aria-label="Acme Payments sample recommendation">
      <figcaption>
        <span className="trace-logo">
          <Layers3 size={19} />
        </span>
        Deal Advisor <small>Sample deal</small>
      </figcaption>
      <div className="trace-account">
        <div>
          <strong>{example.request.account}</strong>
          <span>Fintech · $60,000 · vs. Nimbus</span>
        </div>
        <div>
          <strong>{example.request.discount_ask_pct}%</strong>
          <span>Requested</span>
        </div>
      </div>
      <div className="paths">
        {featured.map((item, index) => (
          <button
            type="button"
            key={item.deal_id}
            data-memory
            aria-pressed={active === index}
            onClick={() => setActive(active === index ? null : index)}
          >
            <span className="win-mark">
              <Check size={16} />
            </span>
            <span>
              <b>{item.text.split(" at ")[1].split(".")[0]}</b>
              <small>{item.deal_id} · Won</small>
            </span>
            <span>
              {item.text.match(/discount pct: (\d+)/)[1]}%
              <small>24 months</small>
            </span>
          </button>
        ))}
        <svg
          viewBox="0 0 120 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            data-path
            pathLength="1"
            d="M0 30 C65 30 40 60 104 60 M0 90 C65 90 40 60 104 60 M104 60 V120"
          />
        </svg>
        <span className="merge">
          <Layers3 size={21} />
        </span>
      </div>
      <div className="conclusion">
        <span className="rate">{example.on.answer.discount_band}</span>
        <div>
          <small>Recommended discount</small>
          <strong>With a 24-month commitment</strong>
        </div>
      </div>
      <div className="source-note" aria-live="polite">
        {active === null ? (
          <>
            <FileText size={15} />
            Showing two of {example.on.memories.length} cited wins
          </>
        ) : (
          featured[active].deal_id +
          " · " +
          featured[active].text.split("reason: ")[1].split("\n")[0]
        )}
      </div>
    </figure>
  );
}

// Adapted from Tripzy PublicLayout, Opening, Lines and Chapter.
function PublicNav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const read = () => setScrolled(window.scrollY > 60);
    read();
    document.addEventListener("scroll", read, { passive: true, capture: true });
    return () =>
      document.removeEventListener("scroll", read, { capture: true });
  }, []);
  return (
    <header className={"public-nav " + (open || scrolled ? "solid" : "")}>
      <Brand />
      <div className={open ? "links expanded" : "links"}>
        {links.map(([href, label]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
        <a href="/login">Demo accounts</a>
      </div>
      <a className="cta" href="/demo?role=rep#step-1">
        Story mode
      </a>
      <button
        className="hamburger"
        aria-label="Menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}
function Chapter({ title, children, id }) {
  return (
    <section id={id} className="chapter" data-show>
      <div className="section-label">
        <span className="dash" />
        {title}
      </div>
      {children}
    </section>
  );
}
const steps = [
  [
    "Remember",
    "Keep the offer, people, objections and outcome together in Hindsight.",
  ],
  [
    "Recall",
    "Find earlier deals in the same industry against the same competitor.",
  ],
  [
    "Advise",
    "Compare the terms buyers accepted with the reasons others walked away.",
  ],
  [
    "Learn",
    "Record the close. The next rep can see the lesson alongside the evidence.",
  ],
];
const uses = [
  ["Deal strategy", "What term would make this price work for both sides?"],
  ["Discounts", "Which offer won the deal with the smallest reduction?"],
  ["Competitors", "When did integration matter more than price?"],
  [
    "Stakeholders",
    "Who raised the audit concern and who can approve the deal?",
  ],
  [
    "Win and loss reviews",
    "Which lesson should the next rep carry into a negotiation?",
  ],
];
export default function Home() {
  const scope = useRef(null);
  const [on, setOn] = useState(true);
  const saved = on ? example.on : example.off;
  useLayoutEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(scope);
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .fromTo(
          q("[data-memory]"),
          { opacity: 0, x: -12 },
          { opacity: 1, x: 0, duration: 0.55, stagger: 0.14 },
          0.3,
        )
        .fromTo(
          q("[data-line]"),
          { yPercent: 110 },
          { yPercent: 0, duration: 0.95, stagger: 0.11 },
          0.1,
        )
        .fromTo(
          q("[data-path]"),
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 0.8, ease: "power2.out" },
          0.62,
        )
        .from(q(".conclusion"), { opacity: 0, y: 8, duration: 0.5 }, 1)
        .from(
          q("[data-sub]"),
          { opacity: 0, y: 15, duration: 0.75, stagger: 0.1 },
          0.45,
        );
      gsap.to(q(".read-progress"), {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: scope.current,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });
      gsap.from(q(".sequence > div"), {
        opacity: 0,
        y: 22,
        stagger: 0.22,
        ease: "power2.out",
        scrollTrigger: {
          trigger: q(".sequence")[0],
          start: "top 90%",
          end: "bottom 80%",
          scrub: 0.4,
        },
      });
      q(".handover>div,.annotations p").forEach((el) =>
        gsap.from(el, {
          opacity: 0,
          x: 16,
          duration: 0.45,
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
        }),
      );
      q("[data-show]").forEach((el) =>
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 94%", once: true },
        }),
      );
    }, scope);
    return () => ctx.revert();
  }, []);
  return (
    <main className="story" ref={scope}>
      <PublicNav />
      <div className="read-progress" aria-hidden="true" />
      <section className="opening">
        <div className="intro">
          <div className="tz-kicker">Sales intelligence that remembers</div>
          <h1>
            {["Every deal teaches", "something.", "Never lose the lesson."].map(
              (line) => (
                <span key={line}>
                  <span data-line>{line}</span>
                </span>
              ),
            )}
          </h1>
          <p data-sub>
            Bring past wins, lost deals and customer promises into your next
            negotiation.
          </p>
          <div className="actions" data-sub>
            <a className="cta" href="/demo?role=rep#step-1">
              Story mode <ArrowRight size={17} />
            </a>
            <a className="cta outline" href="/login">
              Choose a demo account
            </a>
          </div>
        </div>
        <DealTrace />
      </section>
      <Chapter title="The handover" id="product">
        <div className="spread">
          <h2>
            When Rahul leaves,
            <br />
            <em>what stays?</em>
          </h2>
          <div className="handover">
            <p>
              Priya inherits Acme’s $60,000 deal. The pricing request is easy to
              find. Two earlier conversations change how she should respond.
            </p>
            <div>
              <MessageSquare />
              Head of Ops<span>Acme asks for 20% off.</span>
            </div>
            <div>
              <ShieldCheck />
              Security review<span>The CFO wants to discuss audits.</span>
            </div>
            <div>
              <CalendarDays />
              Rahul’s promise<span>Follow up on pricing in June.</span>
            </div>
          </div>
        </div>
      </Chapter>
      <Chapter title="How it works" id="how">
        <h2>From one conversation to the next.</h2>
        <div className="sequence">
          {steps.map(([title, text]) => (
            <div key={title}>
              <h3>
                {title}
                {title !== "Learn" && <ArrowRight size={22} />}
              </h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </Chapter>
      <section className="ink" id="memory">
        <Chapter title="Hindsight memory">
          <div className="spread">
            <div>
              <h2>
                What did Nimbus
                <br />
                <em>win on?</em>
              </h2>
              <p>
                Hindsight keeps the original deal notes across sessions. A rep
                can trace the advice back to individual offers and see where
                price alone fell short.
              </p>
            </div>
            <div className="annotations">
              <p>
                <small>
                  <Check size={15} />
                  D-0001 · Finwave · Won
                </small>
                9% off with a two-year commitment locked in renewal pricing.
              </p>
              <p>
                <small>
                  <Minus size={15} />
                  D-0010 · Tidebridge · Lost
                </small>
                Even at 22% off, the buyer preferred its existing Nimbus banking
                integration.
              </p>
              <p>
                <small>
                  <ArrowDown size={15} />
                  Acme Payments · Handover
                </small>
                The Head of Ops relayed the CFO’s audit concern. Ask who should
                review the security documentation.
              </p>
            </div>
          </div>
        </Chapter>
      </section>
      <Chapter title="Deal Advisor · Saved synthetic example">
        <h2>Same question, with and without memory.</h2>
        <div className="spread preview">
          <div>
            <p>Acme is considering Nimbus. Should we approve 20% off?</p>
            <Segmented
              value={on}
              options={[
                { value: true, label: "Memory ON" },
                { value: false, label: "Memory OFF" },
              ]}
              onChange={setOn}
            />
            <h3>
              {saved.answer.discount_band} · {saved.answer.confidence}{" "}
              confidence
            </h3>
            <p>{saved.answer.advice}</p>
          </div>
          <Evidence memories={saved.memories} mode={on} />
        </div>
      </Chapter>
      <Chapter title="Use cases" id="uses">
        <div className="spread">
          <h2>
            Before the call.
            <br />
            <em>After the close.</em>
          </h2>
          <div>
            {uses.map(([title, text]) => (
              <details key={title}>
                <summary>{title}</summary>
                <p>{text}</p>
              </details>
            ))}
          </div>
        </div>
      </Chapter>
      <footer>
        <Layers3 className="footer-mark" aria-hidden="true" />
        <h2>
          Bring your last deal
          <br />
          to your next call.
        </h2>
        <a className="cta" href="/demo?role=rep#step-1">
          Story mode <ArrowRight size={16} />
        </a>
        <div className="footlinks">
          <Brand />
          {links.map(([href, label]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
          <a href="/login">Demo accounts</a>
        </div>
      </footer>
    </main>
  );
}
