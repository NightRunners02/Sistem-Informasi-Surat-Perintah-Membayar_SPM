/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from "react";

interface LandingCursorProps {
  containerRef: React.RefObject<HTMLElement | null>;
}

type CursorState = "default" | "button" | "link" | "card" | "visual" | "interactive";

const FORM_SELECTOR = 'input, textarea, select, [contenteditable="true"]';
const MAX_ACTIVE_RIPPLES = 5;

/**
 * Lightweight, zero-re-render, spring-smoothed custom cursor and mouse interaction
 * engine for the Landing Page.
 *
 * - Strictly active only on precise pointer devices (mouse/trackpad) and when
 *   prefers-reduced-motion is not enabled.
 * - Preserves default cursor over form controls and keeps pointer-events: none.
 * - Coordinates main dot, trailing outer ring, click ripples, magnetic buttons,
 *   3D card tilt with cursor spotlight, and subtle mouse parallax in a single rAF loop.
 */
export function LandingCursor({ containerRef }: LandingCursorProps) {
  const layerRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const layer = layerRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!container || !layer || !dot || !ring || typeof window === "undefined") return;

    const pointerMQ = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motionMQ = window.matchMedia("(prefers-reduced-motion: no-preference)");

    let active = false;
    let rafId = 0;

    // Pointer & spring coordinates
    let targetX = -100;
    let targetY = -100;
    let dotX = -100;
    let dotY = -100;
    let ringX = -100;
    let ringY = -100;
    let ringVX = 0;
    let ringVY = 0;

    let visible = false;
    let pressed = false;
    let onForm = false;
    let cursorState: CursorState = "default";
    let cursorTheme: "light" | "dark" = "light";

    // Active interactive targets
    let activeMagneticEl: HTMLElement | null = null;
    let magCurrentX = 0;
    let magCurrentY = 0;
    let magTargetX = 0;
    let magTargetY = 0;

    let activeTiltEl: HTMLElement | null = null;
    let tiltCurrentX = 0;
    let tiltCurrentY = 0;
    let tiltTargetX = 0;
    let tiltTargetY = 0;

    let activeSpotlightRow: HTMLElement | null = null;

    // Mouse parallax elements (cached per activation)
    let parallaxItems: Array<{
      el: HTMLElement;
      strength: number;
      cx: number;
      cy: number;
    }> = [];
    let normMX = 0;
    let normMY = 0;

    const ripples: HTMLSpanElement[] = [];

    const resolveStateAndTheme = (
      target: EventTarget | null
    ): { state: CursorState; theme: "light" | "dark"; isForm: boolean } => {
      if (!(target instanceof Element) || !container.contains(target)) {
        return { state: "default", theme: "light", isForm: false };
      }

      const isForm = Boolean(target.closest(FORM_SELECTOR));
      const theme: "light" | "dark" = target.closest('[data-cursor-theme="dark"]')
        ? "dark"
        : "light";

      if (isForm) {
        return { state: "default", theme, isForm: true };
      }

      const explicit = target.closest<HTMLElement>("[data-cursor]")?.dataset.cursor;
      if (
        explicit === "button" ||
        explicit === "link" ||
        explicit === "card" ||
        explicit === "visual" ||
        explicit === "interactive"
      ) {
        return { state: explicit, theme, isForm: false };
      }

      if (target.closest("button, [role='button']")) {
        return { state: "button", theme, isForm: false };
      }
      if (target.closest("a[href]")) {
        return { state: "link", theme, isForm: false };
      }
      if (target.closest('[role="tab"], .gov-step-badge, summary')) {
        return { state: "interactive", theme, isForm: false };
      }

      return { state: "default", theme, isForm: false };
    };

    const syncCursorAttrs = () => {
      dot.dataset.state = cursorState;
      ring.dataset.state = cursorState;
      dot.dataset.theme = cursorTheme;
      ring.dataset.theme = cursorTheme;
      dot.classList.toggle("is-visible", visible);
      ring.classList.toggle("is-visible", visible);
      dot.classList.toggle("is-hidden-form", onForm);
      ring.classList.toggle("is-hidden-form", onForm);
      ring.classList.toggle("is-pressed", pressed);
    };

    const spawnRipple = (x: number, y: number, theme: "light" | "dark") => {
      while (ripples.length >= MAX_ACTIVE_RIPPLES) {
        const oldest = ripples.shift();
        oldest?.remove();
      }
      const el = document.createElement("span");
      el.className = "gov-cursor-ripple";
      el.dataset.theme = theme;
      el.style.left = `${x.toFixed(1)}px`;
      el.style.top = `${y.toFixed(1)}px`;
      layer.appendChild(el);
      ripples.push(el);

      const cleanup = () => {
        el.remove();
        const idx = ripples.indexOf(el);
        if (idx !== -1) ripples.splice(idx, 1);
      };
      el.addEventListener("animationend", cleanup, { once: true });
      window.setTimeout(cleanup, 520);
    };

    const resetMagnetic = () => {
      if (activeMagneticEl) {
        activeMagneticEl.style.transform = "";
        activeMagneticEl = null;
      }
      magTargetX = 0;
      magTargetY = 0;
      magCurrentX = 0;
      magCurrentY = 0;
    };

    const resetTilt = () => {
      if (activeTiltEl) {
        activeTiltEl.style.setProperty("--spot-alpha", "0");
        activeTiltEl.style.transform = "";
        activeTiltEl = null;
      }
      tiltTargetX = 0;
      tiltTargetY = 0;
      tiltCurrentX = 0;
      tiltCurrentY = 0;
    };

    const resetSpotlightRow = () => {
      if (activeSpotlightRow) {
        activeSpotlightRow.style.setProperty("--spot-alpha", "0");
        activeSpotlightRow = null;
      }
    };

    const startLoop = () => {
      if (!rafId && active) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const tick = () => {
      rafId = 0;
      if (!active) return;

      let needsMore = false;

      // 1. Main cursor dot (direct crisp tracking)
      const dxDot = targetX - dotX;
      const dyDot = targetY - dotY;
      dotX += dxDot * 0.72;
      dotY += dyDot * 0.72;
      if (Math.abs(dxDot) > 0.08 || Math.abs(dyDot) > 0.08) needsMore = true;

      // 2. Outer ring (critically damped spring for smooth trailing delay)
      let desiredRingX = targetX;
      let desiredRingY = targetY;

      // Slight magnetic snap of outer ring toward hovered magnetic button
      if (activeMagneticEl && cursorState === "button") {
        const rect = activeMagneticEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        desiredRingX = targetX + (cx - targetX) * 0.14;
        desiredRingY = targetY + (cy - targetY) * 0.14;
      }

      const stiffness = 0.14;
      const damping = 0.72;
      ringVX = (ringVX + (desiredRingX - ringX) * stiffness) * damping;
      ringVY = (ringVY + (desiredRingY - ringY) * stiffness) * damping;
      ringX += ringVX;
      ringY += ringVY;
      if (
        Math.abs(desiredRingX - ringX) > 0.12 ||
        Math.abs(desiredRingY - ringY) > 0.12 ||
        Math.abs(ringVX) > 0.08 ||
        Math.abs(ringVY) > 0.08
      ) {
        needsMore = true;
      }

      const dotScale = pressed ? 0.76 : 1;
      const ringScale = pressed ? 0.84 : 1;

      dot.style.transform = `translate3d(${dotX.toFixed(1)}px, ${dotY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${dotScale})`;
      ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${ringScale})`;

      // 3. Magnetic button interpolation
      if (activeMagneticEl) {
        magCurrentX += (magTargetX - magCurrentX) * 0.18;
        magCurrentY += (magTargetY - magCurrentY) * 0.18;
        const pressLift = pressed ? " scale(0.97)" : "";
        activeMagneticEl.style.transform = `translate3d(${magCurrentX.toFixed(2)}px, ${magCurrentY.toFixed(2)}px, 0)${pressLift}`;
        if (Math.abs(magTargetX - magCurrentX) > 0.04 || Math.abs(magTargetY - magCurrentY) > 0.04) {
          needsMore = true;
        }
      }

      // 4. 3D card tilt interpolation
      if (activeTiltEl) {
        tiltCurrentX += (tiltTargetX - tiltCurrentX) * 0.14;
        tiltCurrentY += (tiltTargetY - tiltCurrentY) * 0.14;
        activeTiltEl.style.transform = `perspective(950px) rotateX(${tiltCurrentX.toFixed(2)}deg) rotateY(${tiltCurrentY.toFixed(2)}deg) translateZ(0)`;
        if (
          Math.abs(tiltTargetX - tiltCurrentX) > 0.02 ||
          Math.abs(tiltTargetY - tiltCurrentY) > 0.02
        ) {
          needsMore = true;
        }
      }

      // 5. Subtle mouse-driven parallax on layered hero/illustration elements
      for (let i = 0; i < parallaxItems.length; i++) {
        const item = parallaxItems[i];
        const tx = normMX * item.strength;
        const ty = normMY * item.strength * 0.72;
        item.cx += (tx - item.cx) * 0.085;
        item.cy += (ty - item.cy) * 0.085;
        item.el.style.transform = `translate3d(${item.cx.toFixed(2)}px, ${item.cy.toFixed(2)}px, 0)`;
        if (Math.abs(tx - item.cx) > 0.05 || Math.abs(ty - item.cy) > 0.05) {
          needsMore = true;
        }
      }

      if (needsMore) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;

      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 800;

      if (!visible) {
        dotX = e.clientX;
        dotY = e.clientY;
        ringX = e.clientX;
        ringY = e.clientY;
        visible = true;
      }

      targetX = e.clientX;
      targetY = e.clientY;
      normMX = (e.clientX / vw - 0.5) * 2;
      normMY = (e.clientY / vh - 0.5) * 2;

      const { state, theme, isForm } = resolveStateAndTheme(e.target);
      cursorState = state;
      cursorTheme = theme;
      onForm = isForm;
      syncCursorAttrs();

      // Update magnetic button target
      const magEl =
        e.target instanceof Element ? e.target.closest<HTMLElement>("[data-magnetic]") : null;
      if (magEl !== activeMagneticEl) {
        resetMagnetic();
        activeMagneticEl = magEl;
      }
      if (activeMagneticEl) {
        const rect = activeMagneticEl.getBoundingClientRect();
        const relX = (e.clientX - (rect.left + rect.width / 2)) / Math.max(rect.width / 2, 1);
        const relY = (e.clientY - (rect.top + rect.height / 2)) / Math.max(rect.height / 2, 1);
        const maxShift = Number(activeMagneticEl.dataset.magnetic || 6);
        magTargetX = Math.max(-1, Math.min(1, relX)) * maxShift;
        magTargetY = Math.max(-1, Math.min(1, relY)) * (maxShift * 0.75);
      }

      // Update 3D tilt + radial spotlight card target
      const tiltEl =
        e.target instanceof Element ? e.target.closest<HTMLElement>(".gov-tilt-card") : null;
      if (tiltEl !== activeTiltEl) {
        resetTilt();
        activeTiltEl = tiltEl;
      }
      if (activeTiltEl) {
        const rect = activeTiltEl.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const nx = (px / Math.max(rect.width, 1) - 0.5) * 2;
        const ny = (py / Math.max(rect.height, 1) - 0.5) * 2;
        const maxDeg = Number(activeTiltEl.dataset.tiltMax || 3.2);
        tiltTargetX = -ny * maxDeg;
        tiltTargetY = nx * maxDeg;
        activeTiltEl.style.setProperty("--spot-x", `${px.toFixed(1)}px`);
        activeTiltEl.style.setProperty("--spot-y", `${py.toFixed(1)}px`);
        activeTiltEl.style.setProperty("--spot-alpha", "1");
      }

      // Update flat spotlight rows
      const rowEl =
        e.target instanceof Element ? e.target.closest<HTMLElement>(".gov-spotlight-row") : null;
      if (rowEl !== activeSpotlightRow) {
        resetSpotlightRow();
        activeSpotlightRow = rowEl;
      }
      if (activeSpotlightRow) {
        const rect = activeSpotlightRow.getBoundingClientRect();
        activeSpotlightRow.style.setProperty("--spot-x", `${(e.clientX - rect.left).toFixed(1)}px`);
        activeSpotlightRow.style.setProperty("--spot-y", `${(e.clientY - rect.top).toFixed(1)}px`);
        activeSpotlightRow.style.setProperty("--spot-alpha", "1");
      }

      startLoop();
    };

    const handlePointerDown = (e: PointerEvent) => {
      if ((e.pointerType !== "mouse" && e.pointerType !== "pen") || e.button !== 0) return;
      pressed = true;
      const { theme, isForm } = resolveStateAndTheme(e.target);
      cursorTheme = theme;
      onForm = isForm;
      syncCursorAttrs();
      if (!isForm && visible) {
        spawnRipple(e.clientX, e.clientY, theme);
      }
      startLoop();
    };

    const handlePointerUp = () => {
      if (!pressed) return;
      pressed = false;
      syncCursorAttrs();
      startLoop();
    };

    const handleLeave = () => {
      visible = false;
      pressed = false;
      normMX = 0;
      normMY = 0;
      resetMagnetic();
      resetTilt();
      resetSpotlightRow();
      syncCursorAttrs();
      startLoop();
    };

    const handleScroll = () => {
      // Refresh hover target state smoothly when scrolling under a stationary pointer
      if (!visible || targetX < 0 || targetY < 0) return;
      const el = document.elementFromPoint(targetX, targetY);
      const { state, theme, isForm } = resolveStateAndTheme(el);
      cursorState = state;
      cursorTheme = theme;
      onForm = isForm;
      syncCursorAttrs();
    };

    const activate = () => {
      if (active) return;
      active = true;
      container.classList.add("has-custom-cursor");

      const nodes: HTMLElement[] = Array.from(container.querySelectorAll("[data-mouse-parallax]"));
      parallaxItems = nodes.map((el) => ({
        el,
        strength: Number(el.dataset.mouseParallax || 10),
        cx: 0,
        cy: 0,
      }));

      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      window.addEventListener("pointerdown", handlePointerDown, { passive: true });
      window.addEventListener("pointerup", handlePointerUp, { passive: true });
      window.addEventListener("blur", handleLeave);
      window.addEventListener("scroll", handleScroll, { passive: true });
      document.addEventListener("mouseleave", handleLeave);
    };

    const deactivate = () => {
      if (!active) return;
      active = false;
      visible = false;
      pressed = false;
      container.classList.remove("has-custom-cursor");
      syncCursorAttrs();
      resetMagnetic();
      resetTilt();
      resetSpotlightRow();
      parallaxItems.forEach((item) => {
        item.el.style.transform = "";
      });
      parallaxItems = [];
      ripples.splice(0).forEach((r) => r.remove());

      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("blur", handleLeave);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mouseleave", handleLeave);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const evaluate = () => {
      if (pointerMQ.matches && motionMQ.matches) {
        activate();
      } else {
        deactivate();
      }
    };

    evaluate();
    pointerMQ.addEventListener("change", evaluate);
    motionMQ.addEventListener("change", evaluate);

    return () => {
      pointerMQ.removeEventListener("change", evaluate);
      motionMQ.removeEventListener("change", evaluate);
      deactivate();
    };
  }, [containerRef]);

  return (
    <div ref={layerRef} className="gov-cursor-layer" aria-hidden="true">
      <div ref={ringRef} className="gov-cursor-ring" data-state="default" data-theme="light" />
      <div ref={dotRef} className="gov-cursor-dot" data-state="default" data-theme="light" />
    </div>
  );
}
