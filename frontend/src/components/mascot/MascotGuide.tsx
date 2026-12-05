"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { useActiveSection } from "@/components/layout/ActiveSection";
import { Icon } from "@/components/ui/Icon";
import { Firefly, type FireflyExpression } from "./Firefly";
import { MASCOT_SAY_EVENT, type MascotSayDetail } from "./mascot-events";
import { dockFor, mascotContext, type MascotContext, type MascotScene, bubbleSide, followOffset, lookVector } from "./mascot-logic";

/**
 * The global firefly guide. One instance lives in the shared PageShell, so it exists on every route and never
 * duplicates. What it does:
 * - Context: route scene (home / styleguide / notFound) + the active section on the landing page.
 * - Position: flies to the context's anchor (`[data-mascot-anchor="<context>"]`, e.g. the hero stage or the 404
 *   panel) while that anchor is on screen; otherwise docks at a per-section spot in the page margin.
 * - Life: follows the cursor a little, looks at it, flaps faster while travelling, blinks, dozes off when idle.
 * - Reactions: elements with `data-mascot-react="excited|curious"` change its expression on hover/focus;
 *   `data-mascot-say="<key>"` adds a short line.
 * - Tips: one short line per context, once per session, auto-hiding; closable; after two closes it stays quiet
 *   (remembered). Clicking the firefly shows/hides the current tip. Components can also ask for a line when
 *   something happens (`mascotSay`, e.g. a track opened); each such line appears at most once per session.
 * - Never in the way: at the end of the page it rests in the footer beside the logo (`data-mascot-anchor="footer"`)
 *   instead of floating over the footer's links; on narrow screens it tucks itself against the edge while a form
 *   field is focused, so it never covers what the visitor is typing.
 * Accessibility: the drawing is aria-hidden; the only controls are the firefly button and the tip's close button;
 * tips are not live regions (they never interrupt a screen reader). Reduced motion: no travel animation, no cursor
 * following, no idle motion — it simply sits at its spot.
 */

const SEEN_KEY = "devtech-guide-seen";
const QUIET_KEY = "devtech-guide-quiet";

function readSet(key: string): Set<string> {
  try {
    return new Set(JSON.parse(sessionStorage.getItem(key) ?? "[]") as string[]);
  } catch {
    return new Set();
  }
}

export function MascotGuide({ scene }: { scene: MascotScene }) {
  const t = useTranslations("mascot");
  const section = useActiveSection();
  const context: MascotContext = mascotContext(scene, section);

  const rootRef = useRef<HTMLDivElement>(null);
  const moverRef = useRef<HTMLDivElement>(null);
  const fireflyRef = useRef<HTMLDivElement>(null);
  const contextRef = useRef(context);

  const [expression, setExpression] = useState<FireflyExpression>("happy");
  const [tip, setTip] = useState<string | null>(null);
  const [side, setSide] = useState<"left" | "right" | "below">("left");
  const [hop, setHop] = useState(false);
  const reactionRef = useRef<FireflyExpression | null>(null);
  const hideTimer = useRef<number>(0);

  const showTip = (key: string, ms = 7000) => {
    setTip(key);
    window.clearTimeout(hideTimer.current);
    if (ms > 0) hideTimer.current = window.setTimeout(() => setTip(null), ms);
  };

  // Greeting per context: once per session, unless the visitor asked for quiet.
  useEffect(() => {
    let quiet = false;
    try {
      quiet = localStorage.getItem(QUIET_KEY) === "1";
    } catch {}
    const seen = readSet(SEEN_KEY);
    if (quiet || seen.has(context)) {
      // A tip from the previous context should not linger after the guide moved on.
      const clear = window.setTimeout(() => setTip(null), 0);
      return () => window.clearTimeout(clear);
    }
    const timer = window.setTimeout(() => {
      showTip(context);
      seen.add(context);
      try {
        sessionStorage.setItem(SEEN_KEY, JSON.stringify([...seen]));
      } catch {}
    }, context === "home" ? 2200 : 500);
    return () => window.clearTimeout(timer);
  }, [context]);

  // Movement, gaze, idle and reactions.
  useEffect(() => {
    const root = rootRef.current;
    const mover = moverRef.current;
    const art = fireflyRef.current;
    if (!root || !mover || !art || typeof window.matchMedia !== "function") return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    // Entrance: with motion allowed the guide flies in from above the top-left; otherwise it simply appears.
    const pos = { x: window.innerWidth * 0.18, y: -160, size: 88, ready: !reduced };
    document.documentElement.dataset.guide = "on";
    const pointer = { x: -1, y: -1, active: false };
    let lastActivity = performance.now();
    let sleepy = false;
    let frame = 0;
    let lastSide = "";
    let lastTransform = "";
    // Frames in a row with an unchanged target: once settled, the loop stops instead of reading layout every frame.
    let lastGoal = "";
    let stillFrames = 0;
    // Only write data attributes when they change: an attribute write invalidates style even with the same value,
    // and the loop runs every frame while an anchor is on screen.
    const setData = (key: "moving" | "place", value: string) => {
      if (root.dataset[key] !== value) root.dataset[key] = value;
    };

    let tucked = false;

    const target = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      // Priority: the context's anchor while its centre is on screen → the footer resting spot (end of the page,
      // so an anchor that is scrolling away never drags the guide off-screen) → an anchor still partly visible.
      const spot = (selector: string) => {
        const el = document.querySelector<HTMLElement>(selector);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        if (r.width <= 0) return null;
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, size: r.width, top: r.top, bottom: r.bottom, h: r.height };
      };
      // The guide sits under the sticky header (z-index), so an anchor only counts while it is below the header:
      // otherwise the guide and its tip (with the close button) would be hidden behind it (WCAG 2.4.11).
      const visibleTop = (document.querySelector("header")?.getBoundingClientRect().bottom ?? 0) - 8;
      const anchor = spot(`[data-mascot-anchor="${contextRef.current}"]`);
      if (anchor && anchor.top >= visibleTop && anchor.y < vh) return { ...anchor, anchored: true, rest: false };
      const rest = spot('[data-mascot-anchor="footer"]');
      if (rest && rest.y > 0 && rest.y < vh - rest.h * 0.6) return { ...rest, anchored: true, rest: true };
      if (anchor && anchor.top >= visibleTop && anchor.top < vh) return { ...anchor, anchored: true, rest: false };
      const dock = dockFor(contextRef.current, vw, vh);
      // Typing on a narrow screen: slide mostly off the right edge, leaving a small peek of light.
      if (tucked) return { ...dock, x: vw + dock.size * 0.18, anchored: false, rest: false };
      return { ...dock, anchored: false, rest: false };
    };

    const tick = () => {
      frame = 0;
      const goal = target();
      let gx = goal.x;
      let gy = goal.y;
      if (fine && !reduced && pointer.active) {
        const off = followOffset(pointer.x - goal.x, pointer.y - goal.y, goal.anchored ? 40 : 26);
        gx += off.x;
        gy += off.y;
      }
      const k = reduced || !pos.ready ? 1 : 0.085;
      pos.x += (gx - pos.x) * k;
      pos.y += (gy - pos.y) * k;
      pos.ready = true;
      if (Math.abs(goal.size - pos.size) > 0.5) {
        pos.size = goal.size;
        root.style.setProperty("--mascot-size", `${Math.round(goal.size)}px`);
      }
      const transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`;
      if (transform !== lastTransform) {
        lastTransform = transform;
        mover.style.transform = transform;
      }
      const distance = Math.hypot(gx - pos.x, gy - pos.y);
      setData("moving", String(distance > 6));

      if (pointer.active) {
        const look = lookVector(pointer.x - pos.x, pointer.y - pos.y, 4.5);
        art.style.setProperty("--look-x", `${look.x.toFixed(2)}px`);
        art.style.setProperty("--look-y", `${look.y.toFixed(2)}px`);
      }

      // Resting in the footer or tucked away: no speech bubble over the content.
      // (Setting null when it is already null is a no-op for React.)
      if (goal.rest || tucked) setTip(null);
      setData("place", goal.rest ? "rest" : tucked ? "tucked" : goal.anchored ? "anchor" : "dock");

      const nextSide = bubbleSide(pos.x, window.innerWidth);
      if (nextSide !== lastSide) {
        lastSide = nextSide;
        setSide(nextSide);
      }

      const idle = performance.now() - lastActivity > 30000;
      if (idle !== sleepy) {
        sleepy = idle;
        if (!reactionRef.current) setExpression(idle ? "sleepy" : "happy");
      }

      // Anchors move with scrolling (incl. the hero's scroll-driven transform) and layout changes. While anchored the
      // loop keeps tracking until the target has not moved for a while, then stops: reading rects every frame forces
      // a synchronous layout per frame (measurable on slow phones). Scroll, resize, input and page-size changes
      // (ResizeObserver below) wake it again; docked, it stops once settled as before.
      const goalKey = `${Math.round(goal.x)},${Math.round(goal.y)},${Math.round(goal.size)}`;
      stillFrames = goalKey === lastGoal ? stillFrames + 1 : 0;
      lastGoal = goalKey;
      const anchorMoving = goal.anchored && (stillFrames < 20 || distance > 0.3);
      if (anchorMoving || (!reduced && (distance > 0.3 || pointer.active))) schedule();
    };
    const schedule = () => {
      if (!frame && document.visibilityState === "visible") frame = window.requestAnimationFrame(tick);
    };
    // The loop may be stopped while the visitor is idle, so one tick is scheduled for when "sleepy" is due.
    let sleepTimer = 0;
    const armSleepTimer = () => {
      window.clearTimeout(sleepTimer);
      sleepTimer = window.setTimeout(schedule, 30050);
    };
    const wake = () => {
      lastActivity = performance.now();
      stillFrames = 0;
      armSleepTimer();
      schedule();
    };
    // Content above an anchor can change size without a scroll (accordions, images, fonts): the page height changes.
    const resized = typeof ResizeObserver === "function" ? new ResizeObserver(() => schedule()) : null;
    resized?.observe(document.body);

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      wake();
    };
    const onPointerLeave = () => {
      pointer.active = false;
      art.style.setProperty("--look-x", "0px");
      art.style.setProperty("--look-y", "0px");
    };

    // Reactions to marked elements (delegated: works for content rendered later too).
    const react = (e: Event) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>("[data-mascot-react]");
      if (!el) return;
      const mood = el.dataset.mascotReact as FireflyExpression;
      reactionRef.current = mood;
      setExpression(mood);
      if (el.dataset.mascotSay) showTip(el.dataset.mascotSay, 3200);
    };
    const unreact = (e: Event) => {
      const el = (e.target as Element | null)?.closest?.("[data-mascot-react]");
      if (!el) return;
      reactionRef.current = null;
      setExpression(sleepy ? "sleepy" : "happy");
    };

    const isField = (el: EventTarget | null) =>
      el instanceof HTMLElement && el.matches("input:not([type=hidden]), textarea, select");
    const onFocusIn = (e: FocusEvent) => {
      if (window.innerWidth < 1024 && isField(e.target)) {
        tucked = true;
        wake();
      }
    };
    const onFocusOut = (e: FocusEvent) => {
      if (tucked && !isField(e.relatedTarget)) {
        tucked = false;
        wake();
      }
    };

    // Lines requested by components (mascotSay): at most once per session each, never in quiet mode.
    let moodTimer = 0;
    const onSay = (e: Event) => {
      const { key, mood } = (e as CustomEvent<MascotSayDetail>).detail ?? {};
      if (!key) return;
      let quiet = false;
      try {
        quiet = localStorage.getItem(QUIET_KEY) === "1";
      } catch {}
      const seen = readSet(SEEN_KEY);
      if (quiet || seen.has(`say:${key}`)) return;
      seen.add(`say:${key}`);
      try {
        sessionStorage.setItem(SEEN_KEY, JSON.stringify([...seen]));
      } catch {}
      if (!tucked) showTip(key, 4000);
      if (mood && !reactionRef.current) {
        setExpression(mood);
        window.clearTimeout(moodTimer);
        moodTimer = window.setTimeout(() => {
          if (!reactionRef.current) setExpression(sleepy ? "sleepy" : "happy");
        }, 1800);
      }
      wake();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    window.addEventListener(MASCOT_SAY_EVENT, onSay);
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake, { passive: true });
    window.addEventListener("keydown", wake);
    document.addEventListener("visibilitychange", wake);
    document.addEventListener("pointerover", react);
    document.addEventListener("pointerout", unreact);
    document.addEventListener("focusin", react);
    document.addEventListener("focusout", unreact);
    armSleepTimer();
    tick();

    return () => {
      delete document.documentElement.dataset.guide;
      if (frame) window.cancelAnimationFrame(frame);
      resized?.disconnect();
      window.clearTimeout(sleepTimer);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      window.removeEventListener(MASCOT_SAY_EVENT, onSay);
      window.clearTimeout(moodTimer);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      window.removeEventListener("keydown", wake);
      document.removeEventListener("visibilitychange", wake);
      document.removeEventListener("pointerover", react);
      document.removeEventListener("pointerout", unreact);
      document.removeEventListener("focusin", react);
      document.removeEventListener("focusout", unreact);
    };
  }, []);

  // New context → new target: update the loop's view of it and wake the loop (it stops when settled).
  useEffect(() => {
    contextRef.current = context;
    window.dispatchEvent(new Event("resize"));
  }, [context]);

  const closeTip = () => {
    setTip(null);
    try {
      const closes = Number(sessionStorage.getItem("devtech-guide-closes") ?? "0") + 1;
      sessionStorage.setItem("devtech-guide-closes", String(closes));
      if (closes >= 2) localStorage.setItem(QUIET_KEY, "1");
    } catch {}
  };

  const onFireflyClick = () => {
    setHop(true);
    window.setTimeout(() => setHop(false), 650);
    if (tip) {
      setTip(null);
    } else {
      try {
        localStorage.removeItem(QUIET_KEY);
        sessionStorage.setItem("devtech-guide-closes", "0");
      } catch {}
      showTip(context);
    }
  };

  return (
    // A labelled complementary landmark, so the guide's controls and tips are not loose content outside landmarks.
    <aside ref={rootRef} aria-label={t("label")} className="mascot" data-context={context} data-hop={hop || undefined} style={{ "--mascot-size": "88px" } as CSSProperties}>
      <div ref={moverRef} className="mascot__mover" style={{ transform: "translate3d(-200px, -200px, 0)" }}>
        <div ref={fireflyRef} className="mascot__bob">
          <Firefly expression={expression} className="size-full" />
        </div>
        <button
          type="button"
          className="mascot__button"
          aria-label={tip ? t("hideTip") : t("showTip")}
          aria-pressed={Boolean(tip)}
          onClick={onFireflyClick}
        />
        {tip && (
          <div className="mascot__bubble" data-side={side}>
            <p>{t(`say.${tip}` as never)}</p>
            <button type="button" className="mascot__bubble-close" aria-label={t("closeTip")} onClick={closeTip}>
              <Icon name="close" className="size-4" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
