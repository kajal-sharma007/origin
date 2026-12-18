"use client";

import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, RotateCcw, RotateCw, X } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { blends } from "@/config/story";
import { motion, moveTo, publishMotion } from "@/lib/motion";
import { AnimatedHeading } from "@/components/ui/AnimatedHeading";

const lastBlend = blends.length - 1;
const number = (index: number) => String(index + 1).padStart(2, "0");

export function Collection() {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const [has3d, setHas3d] = useState(false);
  const [inspecting, setInspecting] = useState(false);
  const current = useRef(0);
  const grabbed = useRef<{ id: number; x: number } | null>(null);

  function select(index: number) {
    if (current.current === index) return;
    current.current = index;
    motion.blend = index;
    publishMotion();
    setActive(index);
  }

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px) and (pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)", () => {
      if (!root.current || !pin.current || !track.current) return;
      const tween = gsap.to(track.current, {
        xPercent: -100 * lastBlend,
        ease: "none",
        onUpdate() { select(Math.round(this.progress() * lastBlend)); },
        scrollTrigger: {
          trigger: pin.current,
          start: () => `top ${document.querySelector("header")?.getBoundingClientRect().height ?? 78}px`,
          end: () => `+=${Math.round(innerHeight * 1.8)}`,
          pin: true,
          scrub: 0.29,
          snap: { snapTo: 1 / lastBlend, duration: { min: .16, max: .36 }, delay: .19 },
          invalidateOnRefresh: true,
        },
      });
      trigger.current = tween.scrollTrigger ?? null;
      return () => { trigger.current = null; };
    });

    const check = () => {
      const ready = document.documentElement.dataset.webgl === "ready";
      setHas3d(ready);
      if (!ready) {
        motion.inspecting = false;
        setInspecting(false);
      }
    };
    check();
    window.addEventListener("origin:webgl", check);
    return () => {
      mm.revert();
      motion.inspecting = false;
      window.removeEventListener("origin:webgl", check);
    };
  }, []);

  function choose(index: number) {
    if (index < 0 || index > lastBlend) return;
    const scroll = trigger.current;
    if (scroll) {
      moveTo(scroll.start + (scroll.end - scroll.start) * (index / lastBlend));
    } else {
      const box = viewport.current;
      box?.scrollTo({ left: box.clientWidth * index, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    }
  }

  function toggleInspection() {
    motion.inspecting = !inspecting;
    if (!inspecting) motion.packageAngle = -.28;
    publishMotion();
    setInspecting(!inspecting);
  }

  function releaseArtwork(event: PointerEvent<HTMLDivElement>) {
    if (grabbed.current?.id !== event.pointerId) return;
    grabbed.current = null;
    delete event.currentTarget.dataset.grab;
  }

  function onArtworkPointer(event: PointerEvent<HTMLDivElement>) {
    if (!matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const { currentTarget } = event;
    const bounds = currentTarget.getBoundingClientRect();
    currentTarget.style.setProperty("--tilt-x", `${((event.clientX - bounds.left) / bounds.width - .5) * 15}deg`);
    currentTarget.style.setProperty("--tilt-y", `${((event.clientY - bounds.top) / bounds.height - .5) * -11}deg`);
  }

  return (
    <section className="collection" id="collection" ref={root} data-stage="7" data-inspecting={inspecting}
      style={{ "--collection-bg": blends[active].backdrop, "--active-ink": blends[active].ink } as CSSProperties}>
      <div className="collection-pin" ref={pin}>
        <div className="collection-header shell">
          <div>
            <p className="eyebrow section-kicker"><span />The collection</p>
            <AnimatedHeading lines={["Find your origin."]} />
          </div>
          <div className="collection-pagination" role="group" aria-label="Browse coffees">
            <button type="button" aria-label="Previous coffee" disabled={active === 0} onClick={() => choose(active - 1)}><ArrowLeft size={17} aria-hidden="true" /></button>
            <span className="collection-counter" aria-hidden="true">{number(active)} / {number(lastBlend)}</span>
            <button type="button" aria-label="Next coffee" disabled={active === lastBlend} onClick={() => choose(active + 1)}><ArrowRight size={17} aria-hidden="true" /></button>
          </div>
        </div>
        <div className="collection-viewport" ref={viewport}
          onScroll={({ currentTarget }) => {
            if (!trigger.current && currentTarget.clientWidth) {
              const index = Math.round(currentTarget.scrollLeft / currentTarget.clientWidth);
              select(Math.max(0, Math.min(lastBlend, index)));
            }
          }}
          onPointerDown={event => {
            if (!inspecting || event.button !== 0 || root.current?.dataset.pouchReady !== "true") return;
            if (!(event.target instanceof Element) || !event.target.closest(".blend-art")) return;
            event.preventDefault();
            grabbed.current = { id: event.pointerId, x: event.clientX };
            event.currentTarget.dataset.grab = "true";
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={event => {
            if (grabbed.current?.id !== event.pointerId) return;
            motion.packageAngle += (event.clientX - grabbed.current.x) * .013;
            grabbed.current.x = event.clientX;
          }}
          onPointerUp={releaseArtwork}
          onPointerCancel={releaseArtwork}
          onLostPointerCapture={releaseArtwork}>

          <div className="collection-track" ref={track} id="blend-panels">
            {blends.map((blend, index) => (
              <article className="blend" key={blend.name} aria-hidden={active !== index}
                style={{ "--blend-ink": blend.ink, "--blend-paper": blend.backdrop, "--blend-color": blend.color } as CSSProperties}>
                <div className="shell blend-inner">
                  <div className="blend-copy">
                    <p className="eyebrow">{blend.roast}</p>
                    <h3>{blend.name}</h3>
                    <p className="blend-profile">{blend.profile}</p>
                    <dl className="blend-details">
                      <div><dt>Tasting notes</dt><dd>{blend.notes}</dd></div>
                      <div><dt>Brew it with</dt><dd>{blend.method}</dd></div>
                    </dl>
                  </div>
                  <div className="blend-art"
                    onPointerMove={onArtworkPointer} onPointerLeave={({ currentTarget }) => {
                    currentTarget.style.removeProperty("--tilt-x");
                    currentTarget.style.removeProperty("--tilt-y");
                  }}>
                    <div className="blend-image">
                      <Image src={blend.image} alt={`ORIGIN ${blend.name} coffee bag`} draggable={false} fill unoptimized />
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
        <div className="shell collection-actions">
          <div className="blend-controls" role="group" aria-label="Choose a coffee blend">
            {blends.map((blend, index) => (
              <button key={blend.name} type="button" aria-label={`${number(index)} ${blend.name}`} aria-pressed={index === active} aria-controls="blend-panels"
                onClick={() => choose(index)} style={{ "--swatch": blend.backdrop } as CSSProperties}>
                <span className="blend-thumb"><Image src={blend.image} alt="" fill unoptimized /></span>
                <span className="blend-select-copy"><strong>{blend.name}</strong><small>{blend.roast}</small></span>
              </button>
            ))}
          </div>
          <div className="collection-inspection">{has3d && <>
            <button className="inspect-button" type="button" aria-pressed={inspecting} onClick={toggleInspection}>
              {inspecting ? <X size={15} aria-hidden="true" /> : <RotateCw size={15} aria-hidden="true" />}
              {inspecting ? "View photograph" : "Rotate packaging"}
            </button>
            {inspecting && <div className="pouch-tools" role="group" aria-label="Rotate the coffee pouch">
              <button type="button" aria-label="Turn pouch left" onClick={() => { motion.packageAngle -= Math.PI / 4; }}><RotateCcw size={16} aria-hidden="true" /></button>
              <button type="button" aria-label="Turn pouch right" onClick={() => { motion.packageAngle += Math.PI / 4; }}><RotateCw size={16} aria-hidden="true" /></button>
            </div>}
          </>}</div>
        </div>
        <p className="sr-only" aria-live="polite">{blends[active].name}, {blends[active].roast}. {blends[active].notes}</p>
      </div>
    </section>
  );
}
