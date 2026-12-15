"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { gsap as GSAP } from "gsap";
import type { ScrollTrigger as Trigger } from "gsap/ScrollTrigger";
import type { CoffeeScene } from "../coffee/coffeeScene";
import { parts } from "../coffee/parts";

const motionQuery = "(prefers-reduced-motion: reduce)";
const scrollKeys = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End"]);

function listenToMotion(callback: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function motionPreference() {
  return window.matchMedia(motionQuery).matches ? "reduced" : "full";
}

function serverPreference() {
  return "pending";
}

function stageName(percent: number) {
  if (percent === 0) return "Assembled";
  if (percent === 100) return "Exploded";
  return "Separating";
}

function seekTimeline(trigger: Trigger, progress: number) {
  trigger.scroll(trigger.start + (trigger.end - trigger.start) * progress);
  trigger.update();
}

export default function Workbench() {
  const preference = useSyncExternalStore(listenToMotion, motionPreference, serverPreference);
  const [motionOverride, setMotionOverride] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [playing, setPlaying] = useState(false);
  const motionEnabled = preference !== "pending" && (motionOverride ?? preference === "full");
  const requested = motionEnabled && !unavailable;
  const interactive = requested && ready;
  const track = useRef<HTMLElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const readout = useRef<HTMLOutputElement>(null);
  const timeline = useRef<Trigger | null>(null);
  const playback = useRef<{ toggle: () => void; stop: () => void } | null>(null);

  useEffect(() => {
    const region = track.current;
    const board = sticky.current;
    const surface = canvas.current;
    if (!requested || !region || !board || !surface) return;
    let closed = false;
    const controller = new AbortController();
    let model: CoffeeScene | undefined;
    let tween: ReturnType<typeof GSAP.to> | undefined;
    let observer: ResizeObserver | undefined;
    let refreshFrame = 0;

    function showPoster() {
      if (closed) return;
      stopPlayback();
      setReady(false);
      setUnavailable(true);
    }
    function contextLost(event: Event) {
      event.preventDefault();
      showPoster();
    }
    surface.addEventListener("webglcontextlost", contextLost);

    function stopPlayback() {
      if (!tween) return;
      tween.kill();
      tween = undefined;
      setPlaying(false);
    }

    function handleScrollKey(event: KeyboardEvent) {
      if (scrollKeys.has(event.key)) stopPlayback();
    }

    function draw(progress: number) {
      if (document.hidden || closed || !model) return;
      // Craft reaches full separation at 72% before the landing reassembles it.
      model.render(progress * 0.72, 0);
      const percent = Math.round(progress * 100);
      const value = String(percent);
      const description = `${percent}% · ${stageName(percent)}`;
      if (slider.current) {
        slider.current.value = value;
        slider.current.setAttribute("aria-valuetext", description);
      }
      if (readout.current) readout.current.value = description;
    }

    async function connect(region: HTMLElement, board: HTMLDivElement, surface: HTMLCanvasElement) {
      // Check WebGL before fetching the interactive scene and scroll controller.
      const context = surface.getContext("webgl2", { antialias: true, alpha: true });
      if (!context) {
        showPoster();
        return;
      }
      const [{ createCoffeeScene }, { gsap }, { ScrollTrigger }] = await Promise.all([
        import("../coffee/coffeeScene"), import("gsap"), import("gsap/ScrollTrigger"),
      ]);
      if (closed) return;
      if (context.isContextLost()) {
        showPoster();
        return;
      }
      model = await createCoffeeScene(surface, context, board, controller.signal);
      if (closed) {
        model.dispose();
        return;
      }
      gsap.registerPlugin(ScrollTrigger);
      const start = () => {
        const top = parseFloat(getComputedStyle(board).top) || 0;
        return Math.max(0, region.getBoundingClientRect().top + window.scrollY - top);
      };
      const trigger = ScrollTrigger.create({
        trigger: region,
        start,
        end: () => Math.min(ScrollTrigger.maxScroll(window), start() + region.offsetHeight - board.offsetHeight),
        onUpdate: (self) => draw(self.progress),
        onRefresh: (self) => draw(self.progress),
      });
      timeline.current = trigger;
      playback.current = {
        stop: stopPlayback,
        toggle() {
          if (tween) {
            stopPlayback();
            return;
          }
          const from = trigger.progress >= 1 ? 0 : trigger.progress;
          if (from === 0) seekTimeline(trigger, 0);
          const playhead = { progress: from };
          let expectedScrollY = window.scrollY;
          setPlaying(true);
          tween = gsap.to(playhead, {
            progress: 1,
            duration: Math.max(0.3, (1 - from) * 6.5),
            ease: "none",
            onUpdate: () => {
              // Let native scrolling take over if it moved the page between frames.
              if (Math.abs(window.scrollY - expectedScrollY) > 1) {
                stopPlayback();
                return;
              }
              seekTimeline(trigger, playhead.progress);
              expectedScrollY = window.scrollY;
            },
            onComplete: () => {
              tween = undefined;
              setPlaying(false);
            },
          });
        },
      };
      observer = new ResizeObserver(() => {
        cancelAnimationFrame(refreshFrame);
        refreshFrame = requestAnimationFrame(() => trigger.refresh());
      });
      observer.observe(region);
      observer.observe(board);
      observer.observe(surface);
      draw(trigger.progress);
      setReady(true);
    }
    function resume() {
      if (document.hidden) stopPlayback();
      draw(timeline.current?.progress ?? 0);
    }
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("wheel", stopPlayback, { passive: true });
    window.addEventListener("touchmove", stopPlayback, { passive: true });
    window.addEventListener("keydown", handleScrollKey);
    void connect(region, board, surface).catch(showPoster);
    return () => {
      closed = true;
      controller.abort();
      stopPlayback();
      surface.removeEventListener("webglcontextlost", contextLost);
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("wheel", stopPlayback);
      window.removeEventListener("touchmove", stopPlayback);
      window.removeEventListener("keydown", handleScrollKey);
      observer?.disconnect();
      cancelAnimationFrame(refreshFrame);
      timeline.current?.kill();
      timeline.current = null;
      playback.current = null;
      model?.dispose();
      setReady(false);
    };
  }, [requested]);

  function seek(percent: number) {
    playback.current?.stop();
    const trigger = timeline.current;
    if (trigger) seekTimeline(trigger, percent / 100);
  }

  function toggleMotion() {
    setReady(false);
    setUnavailable(false);
    setMotionOverride(unavailable || !motionEnabled);
  }

  return (
    <section className="lab-track" data-interactive={interactive} ref={track} aria-labelledby="machine-heading">
      <div className="lab-sticky" ref={sticky}>
        <div className="lab-board">
          <figure className="lab-stage">
            {requested && <canvas className="lab-canvas" ref={canvas} aria-label="Orbiting view of an espresso machine with separating parts and coffee grounds" role="img" />}
            {!interactive && <Image className="lab-poster" src="/images/espresso-craft-hero.webp" alt="Studio study of an assembled oxblood espresso machine and ceramic cup." width={1250} height={1000} sizes="(max-width: 760px) 100vw, 65vw" />}
            <figcaption className="lab-caption">{interactive ? "BrewOS espresso machine" : "Assembled view"}</figcaption>
          </figure>
          <aside className="lab-panel" aria-labelledby="machine-heading">
            <p className="lab-kicker">Assembly study</p>
            <h2 id="machine-heading">Inside the machine.</h2>
            <div className="lab-controls">
              <div hidden={!interactive} className="lab-scrubber">
                <label htmlFor="assembly-progress">Assembly timeline</label>
                <output htmlFor="assembly-progress" aria-live="off" ref={readout}>0% · Assembled</output>
                <input ref={slider} id="assembly-progress" type="range" min="0" max="100" step="1" defaultValue="0" onChange={(event) => seek(event.currentTarget.valueAsNumber)} aria-describedby="timeline-help" />
              </div>
              <p className="lab-help" id="timeline-help">{interactive
                ? "Scroll or drag to orbit and separate the parts. Reverse to reassemble."
                : unavailable ? "The 3D view is unavailable. Explore the parts in the guide below."
                : requested ? "Preparing the 3D view…"
                : "Static view of the espresso machine."}</p>
              <div className="lab-actions">
                {interactive && <button type="button" className="lab-toggle lab-play" onClick={() => playback.current?.toggle()}>
                  {playing ? "Pause animation" : "Play animation"}
                </button>}
                {preference !== "pending" && <button type="button" className="lab-toggle" onClick={toggleMotion}>
                  {unavailable ? "Retry 3D view" : motionEnabled ? "Use static view" : "Enable motion"}
                </button>}
              </div>
            </div>
            <ol className="lab-parts" aria-label="Machine parts">{parts.map(({ name, description }) =>
              <li key={name}><span>{name}</span><small>{description}</small></li>
            )}</ol>
          </aside>
        </div>
      </div>
    </section>
  );
}
