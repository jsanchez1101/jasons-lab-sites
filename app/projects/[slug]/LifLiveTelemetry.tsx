"use client";

import { useEffect, useState } from "react";

const decisions = [
  {
    step: "001",
    sensors: ["heading east", "food west", "food south", "path clear"],
    action: "RIGHT",
    reward: "+0.08",
    values: { left: 25, straight: 25, right: 48 },
    spikes: { left: 0, straight: 0, right: 2 },
    thought: "Food is behind-left in absolute space. The east × south context activates most strongly, so the right motor spikes twice and wins the inhibitory competition.",
  },
  {
    step: "024",
    sensors: ["heading west", "food north", "danger straight"],
    action: "RIGHT",
    reward: "+0.08",
    values: { left: 1, straight: -16.05, right: 23.9 },
    spikes: { left: 0, straight: 0, right: 3 },
    thought: "The straight danger channel suppresses that motor below zero. The right population remains safe, emits three spikes, and turns the snake away from the wall.",
  },
  {
    step: "099",
    sensors: ["heading east", "food east", "food south", "danger right"],
    action: "STRAIGHT",
    reward: "+0.08",
    values: { left: 4.27, straight: 48, right: -11.79 },
    spikes: { left: 0, straight: 4, right: 0 },
    thought: "Food remains ahead while the right turn is unsafe. Learned excitation drives the straight motor to four spikes; recurrent inhibition keeps both alternatives silent.",
  },
  {
    step: "115",
    sensors: ["heading east", "food west", "food north", "danger straight", "danger right"],
    action: "LEFT",
    reward: "+0.08",
    values: { left: 48, straight: -15.01, right: -15 },
    spikes: { left: 4, straight: 0, right: 0 },
    thought: "Two danger flags silence straight and right. The only safe population is left, which fires four times and cleanly wins the motor vote.",
  },
] as const;

const motorNames = ["left", "straight", "right"] as const;

export default function LifLiveTelemetry() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(
      () => setActive((current) => (current + 1) % decisions.length),
      3600,
    );
    return () => window.clearInterval(timer);
  }, []);

  const decision = decisions[active];

  return (
    <div className="lifTelemetry">
      <figure className="lifReplay">
        <img src="/lif-snake-gameplay.gif" alt="Recorded trained LIF controller playing Snake with motor spike and action-value charts" />
        <figcaption><span className="liveDot" /> FIXED-SEED EVALUATION REPLAY · SCORE 15</figcaption>
      </figure>

      <section className="thinkingPanel" aria-label="Live controller decision description" aria-live="polite">
        <div className="thinkingHeader">
          <div><span className="thinkingPulse" /> LIVE CONTROLLER TRACE</div>
          <b>STEP {decision.step}</b>
        </div>
        <div className="sensorRow">
          {decision.sensors.map((sensor) => <span key={sensor}>{sensor}</span>)}
        </div>
        <div className="motorReadout">
          {motorNames.map((motor) => {
            const value = decision.values[motor];
            const width = Math.max(3, ((value + 40) / 90) * 100);
            return (
              <div className={decision.action.toLowerCase() === motor ? "motorActive" : ""} key={motor}>
                <span>{motor}</span>
                <i><b style={{ width: `${width}%` }} /></i>
                <strong>{value.toFixed(2)}</strong>
                <small>{decision.spikes[motor]} spikes</small>
              </div>
            );
          })}
        </div>
        <div className="decisionResult">
          <span>SELECTED ACTION</span><strong>{decision.action}</strong><small>reward {decision.reward}</small>
        </div>
        <p className="thinkingCopy"><span>WHAT THE NETWORK IS DOING</span>{decision.thought}</p>
        <div className="traceControls" aria-label="Select a recorded controller decision">
          {decisions.map((item, index) => (
            <button
              className={index === active ? "active" : ""}
              key={item.step}
              onClick={() => setActive(index)}
              aria-label={`Show decision at step ${item.step}`}
              aria-pressed={index === active}
            >{item.step}</button>
          ))}
        </div>
        <p className="traceNote">Observable inputs, action values, and spikes—not a generated chain-of-thought.</p>
      </section>
    </div>
  );
}
