"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { chapters } from "@/config/story";

const speed = 54;

export function JourneyRail() {
  const viewport = useRef<HTMLDivElement>(null);
  const primary = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const rail = viewport.current;
    const original = primary.current;
    if (paused || !rail || !original) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const canHover = matchMedia("(any-hover: hover)");
    let visible = false;
    let width = original.offsetWidth;
    let offset = rail.scrollLeft;
    let frame = 0;
    let previous = 0;

    function advance(now: number) {
      if (!rail) return;
      const elapsed = previous ? Math.min(40, now - previous) : 0;
      previous = now;
      offset -= elapsed * speed / 1000;
      if (offset <= 0) offset += width;
      rail.scrollLeft = offset;
      frame = requestAnimationFrame(advance);
    }

    function sync() {
      if (!rail) return;
      cancelAnimationFrame(frame);
      previous = 0;
      if (!visible || !width || reduced.matches || (canHover.matches && rail.matches(":hover"))
        || rail.contains(document.activeElement)) return;
      offset = rail.scrollLeft % width;
      frame = requestAnimationFrame(advance);
    }

    function resize() {
      width = original?.offsetWidth ?? 0;
      sync();
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .25;
      sync();
    }, { threshold: .25 });
    const sizes = new ResizeObserver(resize);
    observer.observe(rail);
    sizes.observe(original);
    rail.addEventListener("pointerenter", sync);
    rail.addEventListener("pointerleave", sync);
    rail.addEventListener("focusin", sync);
    rail.addEventListener("focusout", sync);
    reduced.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      sizes.disconnect();
      rail.removeEventListener("pointerenter", sync);
      rail.removeEventListener("pointerleave", sync);
      rail.removeEventListener("focusin", sync);
      rail.removeEventListener("focusout", sync);
      reduced.removeEventListener("change", sync);
    };
  }, [paused]);

  return (
    <nav className="chapter-nav shell" id="journey-chapters" aria-label="Journey chapters">
      <div className="chapter-nav-viewport" ref={viewport} data-lenis-prevent-horizontal
        onPointerDown={event => { if (event.pointerType !== "mouse") setPaused(true); }}
        onWheel={event => { if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) setPaused(true); }}>
        <div className="chapter-nav-track">
          {[false, true].map(repeat => (
            <div className={repeat ? "chapter-nav-set chapter-nav-repeat" : "chapter-nav-set"} key={String(repeat)}
              ref={repeat ? null : primary} aria-hidden={repeat || undefined}>
              {chapters.map(chapter => (
                <a href={`#${chapter.id}`} key={chapter.id} tabIndex={repeat ? -1 : undefined}>
                  <Image className="chapter-nav-still" src={chapter.image} alt="" width={128} height={80}
                    sizes="(min-width: 1060px) 120px, 1px" draggable={false} />
                  <span className="chapter-nav-number" aria-hidden="true">{chapter.number}</span>
                  <div className="chapter-nav-copy">{chapter.name}<small>{chapter.action}</small></div>
                </a>
              ))}
            </div>
          ))}
        </div>
      </div>
      <button type="button" className="chapter-nav-motion" aria-label={paused ? "Resume chapter movement" : "Pause chapter movement"}
        onClick={() => setPaused(value => !value)}>
        {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
      </button>
    </nav>
  );
}
