"use client";

import { useState, useRef, type PointerEvent } from "react";
import { motion } from "@/lib/motion";

export function BrewMotion() {
  const pointer = useRef<{x: number; id: number} | null>(null);
  const moved = useRef(false);
  const [dragging, setDragging] = useState(false);

  function release(event: PointerEvent<HTMLButtonElement>) {
    if (pointer.current?.id !== event.pointerId) return;
    pointer.current = null;
    setDragging(false);
  }

  return (
    <button
      className="brew-turn"
      type="button"
      aria-label="Turn the finished espresso cup"
      data-grabbing={dragging}
      onPointerDown={event => {
        if (event.button !== 0) return;
        moved.current = false;
        pointer.current = {x: event.clientX, id: event.pointerId};
        event.currentTarget.setPointerCapture(event.pointerId);
        setDragging(true);
      }}
      onPointerMove={event => {
        if (!pointer.current || pointer.current.id !== event.pointerId) return;
        const delta = event.clientX-pointer.current.x;
        if (Math.abs(delta) > 1) moved.current = true;
        motion.brewAngle = Math.max(-1.2,Math.min(1.2,motion.brewAngle+delta*.012));
        pointer.current.x = event.clientX;
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onClick={event => {
        if (event.detail === 0 || !moved.current) motion.brewAngle = motion.brewAngle > .1 ? -.6 : .6;
      }}
      onKeyDown={event => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        const amount = event.key === "ArrowLeft" ? -.22 : .22;
        motion.brewAngle = Math.max(-1.2,Math.min(1.2,motion.brewAngle+amount));
        event.preventDefault();
      }}
    >
      <span aria-hidden="true">↔</span>
      <span>Drag to turn</span>
    </button>
  );
}
