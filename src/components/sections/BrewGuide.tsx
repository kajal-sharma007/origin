"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { brewMethods } from "@/config/brewing";
import { AnimatedHeading } from "@/components/ui/AnimatedHeading";

export function BrewGuide() {
  const [active, setActive] = useState(0);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const method = brewMethods[active];

  useEffect(() => {
    if (!playing) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const stopForReducedMotion = () => {
      if (preference.matches) setPlaying(false);
    };
    preference.addEventListener("change", stopForReducedMotion);
    const timer = window.setTimeout(() => {
      if (step === method.steps.length - 1) setPlaying(false);
      else setStep(step + 1);
    }, 2900);
    return () => {
      clearTimeout(timer);
      preference.removeEventListener("change", stopForReducedMotion);
    };
  }, [method, playing, step]);

  function selectMethod(index: number) {
    if (index === active) return;
    setPlaying(false);
    setStep(0);
    setActive(index);
  }

  return (
    <section className="brew-guide" id="brew-guide" data-stage="9" aria-labelledby="brew-guide-label">
      <div className="shell brew-guide-inner">
        <div className="brew-guide-title">
          <p className="eyebrow" id="brew-guide-label"><span />Brew guide</p>
          <AnimatedHeading lines={["Make it", "your ritual."]} />
        </div>
        <div className="brew-selector brew-guide-methods" role="group" aria-label="Choose a brewing method">
          {brewMethods.map((option, index) => (
            <button key={option.id} type="button" aria-pressed={active === index} onClick={() => selectMethod(index)}>{option.label}</button>
          ))}
        </div>
        <figure className="brew-guide-photo">
          {brewMethods.map((option, index) => (
            <div className="brew-guide-plate" data-active={index === active} aria-hidden={index !== active} key={option.id}>
              <Image src={`/brewing/${option.id}.webp`} alt={option.alt} fill sizes="(max-width: 850px) 90vw, 48vw" />
            </div>
          ))}
        </figure>
        <div className="brew-guide-detail">
          <dl className="brew-measurements" key={method.id}>
            <div><dt>Coffee</dt><dd>{method.coffee}</dd></div>
            <div><dt>{method.id === "espresso" ? "Yield" : "Water"}</dt><dd>{method.amount}</dd></div>
            <div><dt>Time</dt><dd>{method.time}</dd></div>
          </dl>
          <ol className="brew-steps" aria-label={`${method.label} steps`}>
            {method.steps.map((option, index) => (
              <li key={option.label}>
                <button type="button" aria-current={step === index ? "step" : undefined} onClick={() => { setPlaying(false); setStep(index); }}>
                  <span aria-hidden="true">0{index + 1}</span>{option.label}
                </button>
              </li>
            ))}
          </ol>
          <div className="brew-step-detail" aria-live="polite">
            <p key={`${method.id}-${step}`}>{method.steps[step].detail}</p>
          </div>
          <div className="brew-guide-actions">
            <button type="button" className="brew-autoplay" onClick={() => {
              if (playing) setPlaying(false);
              else {
                if (step === method.steps.length - 1) setStep(0);
                setPlaying(true);
              }
            }}>
              {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
              {playing ? "Pause steps" : "Play steps"}
            </button>
            <a className="brew-text-link brew-source" href={method.source}>{method.sourceName} recipe <ArrowUpRight size={14} aria-hidden="true" /></a>
          </div>
        </div>
      </div>
    </section>
  );
}
