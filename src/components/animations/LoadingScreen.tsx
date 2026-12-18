"use client";

import { useEffect, useState } from "react";

export function LoadingScreen() {
  const [progress, setProgress] = useState(100);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const hero = document.querySelector<HTMLImageElement>(".hero-photo img");
    const cached = () => {
      try { return sessionStorage.getItem("origin-visited") === "yes"; } catch { return false; }
    };
    if (!hero || cached() || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tasks: Promise<unknown>[] = [];
    if (!hero.complete) tasks.push(hero.decode());
    if (document.fonts.status !== "loaded") tasks.push(document.fonts.ready);
    if (!tasks.length) return;
    let settled = 0;
    let unmounted = false;
    const frame = requestAnimationFrame(() => {
      if (settled === tasks.length) return;
      setProgress(Math.round(settled / tasks.length * 100));
      setShow(true);
    });
    for (const task of tasks) {
      void task.catch(() => undefined).then(() => {
        settled += 1;
        if (unmounted) return;
        setProgress(Math.round(settled / tasks.length * 100));
        if (settled === tasks.length) {
          setShow(false);
          try { sessionStorage.setItem("origin-visited", "yes"); } catch { /* Storage is optional. */ }
        }
      });
    }
    return () => { unmounted = true; cancelAnimationFrame(frame); };
  }, []);

  return (
    <div className="loading-screen" data-active={show} aria-hidden="true">
      <svg className="loading-cup" viewBox="0 0 70 58" focusable="false">
        <defs>
          <clipPath id="loading-cup-interior"><path d="M9 9h43v4c0 20-7 31-21 31h-1C16 44 9 33 9 13Z" /></clipPath>
        </defs>
        <g clipPath="url(#loading-cup-interior)">
          <rect className="loading-coffee" x="8" y={45-progress*.36} width="45" height="38" rx="3" fill="#bc7849" />
        </g>
        <path d="M8 8h45v5c0 20-7 32-22 32S8 33 8 13V8Zm45 4h6c11 0 9 15-3 17l-6 1M3 51h58" fill="none" stroke="#eedbc0" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      <div className="text-mask"><div className="loading-wordmark">ORIGIN.</div></div>
      <div className="loading-percent">{progress}%</div>
    </div>
  );
}
