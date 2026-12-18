"use client";

import { useState } from "react";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import { grindSizes } from "@/config/brewing";
import { AnimatedHeading } from "@/components/ui/AnimatedHeading";
import { ExtractionDiagram } from "./ExtractionDiagram";

export function GrindSize() {
  const [active, setActive] = useState(1);
  const [replay, setReplay] = useState(0);
  const grind = grindSizes[active];

  return (
    <section className="grind-size" id="grind-size" data-stage="8" aria-labelledby="grind-size-label">
      <div className="shell grind-size-inner">
        <div className="grind-size-copy">
          <p className="eyebrow" id="grind-size-label"><span />Grind size</p>
          <AnimatedHeading lines={["Same coffee.", "Different grind."]} />
          <p className="grind-size-intro">Choose a grind and watch how quickly water moves through the grounds.</p>
          <div className="brew-selector" role="group" aria-label="Choose a grind size">
            {grindSizes.map((option, index) => (
              <button key={option.label} type="button" aria-pressed={active === index} onClick={() => setActive(index)}>{option.label}</button>
            ))}
          </div>
        </div>
        <figure className="grind-size-visual">
          <ExtractionDiagram grind={grind} replay={replay} />
          <figcaption className="grind-size-caption">
            <span>Water through a coffee bed</span>
            <button type="button" className="extraction-replay" onClick={() => setReplay(value => value + 1)}><RotateCcw size={14} aria-hidden="true" />Replay flow</button>
          </figcaption>
        </figure>
        <div className="grind-size-notes">
          <div className="grind-size-detail" aria-live="polite">
            <div key={grind.label}>
              <h3>{grind.suitable}</h3>
              <p>{grind.description}</p>
            </div>
          </div>
          <a className="brew-text-link" href="#brew-guide">Find your brew method <ArrowUpRight size={15} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  );
}
