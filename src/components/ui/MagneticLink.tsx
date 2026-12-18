"use client";

import type { MouseEvent, ReactNode } from "react";

export function MagneticLink({ href, className = "", children }: { href: string; className?: string; children: ReactNode }) {
  const move = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const element = event.currentTarget;
    const bounds = element.getBoundingClientRect();
    element.style.setProperty("--pull-x", `${(event.clientX - bounds.left - bounds.width / 2) * 0.13}px`);
    element.style.setProperty("--pull-y", `${(event.clientY - bounds.top - bounds.height / 2) * 0.25}px`);
  };

  return (
    <a href={href} className={`button magnetic ${className}`} onMouseMove={move} onMouseLeave={({ currentTarget }) => {
      currentTarget.style.removeProperty("--pull-x");
      currentTarget.style.removeProperty("--pull-y");
    }}>
      {children}
    </a>
  );
}
