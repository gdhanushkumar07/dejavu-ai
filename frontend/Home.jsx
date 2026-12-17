import React, { useLayoutEffect, useEffect, useRef, useState } from "react";
import { Layers3, Menu, X, ArrowRight } from "lucide-react";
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
        <a href="/login">Sign in</a>
      </div>
      <a className="cta" href="/signup">
        Get started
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
          q("[data-hero-img]"),
          { scale: 1.1 },
          { scale: 1, duration: 2.4 },
          0,
        )
        .fromTo(
          q("[data-line]"),
          { yPercent: 110 },
          { yPercent: 0, duration: 0.95, stagger: 0.11 },
          0.1,
        )
        .from(
          q("[data-sub]"),
          { opacity: 0, y: 15, duration: 0.75, stagger: 0.1 },
          0.45,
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
      <section className="opening">
        <img data-hero-img src="/amber-fort.webp" alt="" />
        <div className="intro">
          <div className="tz-kicker">Sales intelligence that remembers</div>
          <h1>
            {["Every deal teaches", "something.", "Dejavu remembers."].map(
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
            <a className="cta" href="/signup">
              Get started <ArrowRight size={17} />
            </a>
            <a className="cta outline" href="#how">
              Explore how it works
            </a>
          </div>
        </div>
        <a data-sub className="margin-note" href="#memory">
          <small>Acme Payments · Sample deal</small>
          <strong>
            20% requested → {example.on.answer.discount_band} advised
          </strong>
          See the {example.on.memories.length} past wins{" "}
          <ArrowRight size={14} />
        </a>
        <a
          className="credit"
          href="https://commons.wikimedia.org/wiki/File:20191219_Fort_Amber,_Amer,_Jaipur_0955_9481.jpg"
        >
          Amber Fort · Jakub Hałun · CC BY-SA 4.0
        </a>
      </section>
      <Chapter title="The handover" id="product">
        <div className="spread">
          <h2>
            When Rahul leaves,
            <br />
            <em>what stays?</em>
          </h2>
          <div>
            <p>
              Priya inherits a $60,000 deal. Acme wants 20% off. Its CFO raised
              a security concern and Rahul promised a June price review.
            </p>
            <p>
              Those details can disappear across calls and inboxes. Without
              them, Priya risks repeating a lost pitch or giving away a discount
              another rep already learned to negotiate.
            </p>
          </div>
        </div>
      </Chapter>
      <Chapter title="How it works" id="how">
        <h2>From one conversation to the next.</h2>
        <div className="sequence">
          {steps.map(([title, text]) => (
            <div key={title}>
              <h3>{title}</h3>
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
                <small>D-0001 · Finwave · Won</small>9% off with a two-year
                commitment locked in renewal pricing.
              </p>
              <p>
                <small>D-0010 · Tidebridge · Lost</small>Even at 22% off, the
                buyer preferred its existing Nimbus banking integration.
              </p>
              <p>
                <small>Acme Payments · Handover</small>The Head of Ops relayed
                the CFO’s audit concern. Ask who should review the security
                documentation.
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
        <h2>
          Bring your last deal
          <br />
          to your next call.
        </h2>
        <a className="cta" href="/signup">
          Get started <ArrowRight size={16} />
        </a>
        <div className="footlinks">
          <Brand />
          {links.map(([href, label]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
          <a href="/login">Sign in</a>
        </div>
      </footer>
    </main>
  );
}
