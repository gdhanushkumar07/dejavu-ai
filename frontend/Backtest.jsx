import React from "react";
import report from "../docs/backtest.json";
export default function Backtest() {
  const s = report.summary;
  return (
    <figure className="report">
      <div className="section-label">
        Backtest · {report.rows.length} holdouts
      </div>
      <h2>Discount decisions</h2>
      {[
        [s.below, s.wins, "Wins with a lower recommendation"],
        [
          s.avoided,
          s.losses,
          `Recommendations outside ${s.loss_range[0]}–${s.loss_range[1]}% on losses`,
        ],
      ].map(([n, total, label]) => (
        <div key={label}>
          <p>
            {label}{" "}
            <strong>
              {n}/{total}
            </strong>
          </p>
          <meter min="0" max={total} value={n} aria-label={label} />
        </div>
      ))}
      <p>
        Average difference on wins, actual minus recommended maximum:{" "}
        {s.mean_points} percentage points.
      </p>
      <figcaption>{report.label}</figcaption>
    </figure>
  );
}
