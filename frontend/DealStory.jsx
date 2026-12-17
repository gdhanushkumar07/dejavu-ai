import React, { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
const scenes = [
  [
    "The handover",
    "A promise buried in the notes",
    "Rahul promised Acme a June price review. Priya inherits the account with one direct contact and a 20% discount request.",
    "Acme Payments",
    "June price review",
    "Head of Ops · CFO audit concern",
  ],
  [
    "Remember",
    "Keep the terms beside the outcome",
    "Finwave accepted a two-year commitment for predictable renewal pricing. Its deal record keeps the discount and reason together.",
    "Finwave · D-0001",
    "9% discount",
    "Won · 24-month term",
  ],
  [
    "Recall",
    "Find comparable wins and losses",
    "Nimbus also competed for Tidebridge. Even a 22% offer could not displace its existing integration.",
    "Tidebridge · D-0010",
    "22% discount",
    "Lost · Existing banking integration",
  ],
  [
    "Advise",
    "Offer the smallest supported discount",
    "The saved Acme answer draws on four fintech wins. Finwave supplies the lowest winning discount among those citations.",
    "Acme Payments",
    "9% recommended",
    "24-month term · 4 cited wins",
  ],
  [
    "Learn",
    "Carry a new loss into the next call",
    "Record Orbit’s 19% loss with one contact in the guided workspace. Ask about Acme again to inspect the new citation.",
    "Orbit Finance",
    "19% discount",
    "Demo close · One contact",
  ],
];
export default function DealStory() {
  const root = useRef(null),
    [active, setActive] = useState(0);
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
  function record(s) {
    return (
      <div className="scene-record">
        <small>{s[3]}</small>
        <strong>{s[4]}</strong>
        <span>{s[5]}</span>
      </div>
    );
  }
  return (
    <section className="chapter narrative" id="how" ref={root}>
      <div className="narrative-rail">
        <span className="section-label">The Acme story</span>
        <h2>
          From handover
          <br />
          to the next offer.
        </h2>
        <nav aria-label="Story scenes">
          {scenes.map(([title], i) => (
            <a
              key={title}
              href={"#scene-" + i}
              aria-current={i === active ? "step" : undefined}
            >
              {title}
            </a>
          ))}
        </nav>
        {record(scenes[active])}
      </div>
      <div>
        {scenes.map((s, i) => (
          <article key={s[0]} id={"scene-" + i}>
            <small>{s[0]}</small>
            <h3>{s[1]}</h3>
            <p>{s[2]}</p>
            {record(s)}
            {i === 4 && (
              <a className="cta" href="/demo?role=rep#step-1">
                Try the guided deal <ArrowRight size={16} />
              </a>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
