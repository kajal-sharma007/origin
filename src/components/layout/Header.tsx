"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, Pause, Play, X } from "lucide-react";
import { navigation } from "@/config/story";

export function Header() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);

  return (
    <header className="site-header">
      <div className="header-inner shell">
        <a className="wordmark" href="#top" aria-label="Origin home" onClick={() => setOpen(false)}>ORIGIN<span>.</span></a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navigation.map(({ href, name }) => <a key={href} href={href}>{name}</a>)}
        </nav>
        <a className="header-cta" href="#collection">Explore Our Coffee</a>
        <span className="masthead-chapter" aria-hidden="true">Prologue</span>
        <div className="film-controls" data-film-controls role="group" aria-label="Journey film controls">
          <span className="film-controls-chapter" data-film-chapter>Prologue</span>
          <button type="button" data-toggle-journey aria-label="Pause the film">
            <Pause className="film-pause-icon" size={17} aria-hidden="true" />
            <Play className="film-resume-icon" size={17} aria-hidden="true" />
          </button>
          <button type="button" data-exit-journey aria-label="Exit the film"><X size={18} aria-hidden="true" /></button>
        </div>
        <button ref={toggle} className="menu-toggle" type="button" aria-controls="mobile-navigation" aria-expanded={open} aria-label={open ? "Close navigation" : "Open navigation"} onClick={() => setOpen(!open)}>
          {open ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>
      <div className="journey-progress" aria-hidden="true" />
      <nav id="mobile-navigation" className="mobile-nav" hidden={!open} aria-label="Mobile navigation">
        {navigation.map(({ href, name }) => <a key={href} href={href} onClick={() => setOpen(false)}>{name}</a>)}
      </nav>
    </header>
  );
}
