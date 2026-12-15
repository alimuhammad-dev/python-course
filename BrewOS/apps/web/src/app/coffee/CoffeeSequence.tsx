"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { CoffeeScene } from "./coffeeScene";

import { parts } from "./parts";

export default function CoffeeSequence() {
  const sequence = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const poster = useRef<HTMLImageElement>(null);
  const origin = useRef<HTMLElement>(null);
  const sip = useRef<HTMLElement>(null);

  useEffect(() => {
    const region = sequence.current;
    const surface = frame.current;
    const mount = layer.current;
    const intro = origin.current;
    const image = poster.current;
    const finalChapter = sip.current;
    if (!region || !surface || !mount || !intro || !image || !finalChapter || !("IntersectionObserver" in window)) return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop = () => {};

    function connect(region: HTMLDivElement, surface: HTMLDivElement, mount: HTMLDivElement, intro: HTMLElement, image: HTMLImageElement, finalChapter: HTMLElement) {
      const controller = new AbortController();
      const { signal } = controller;
      const canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      let gl: WebGL2RenderingContext | null = null;
      let scene: CoffeeScene | undefined;
      let detachTimeline: (() => void) | undefined;
      let resize: ResizeObserver | undefined;
      let frameRequest = 0;

      function dispose() {
        if (signal.aborted) return;
        controller.abort();
        delete region.dataset.live;
        region.style.removeProperty("--cream-arrival");
        cancelAnimationFrame(frameRequest);
        observer.disconnect();
        resize?.disconnect();
        detachTimeline?.();
        canvas.removeEventListener("webglcontextlost", restorePoster);
        if (scene) scene.dispose();
        else if (gl && !gl.isContextLost()) gl.getExtension("WEBGL_lose_context")?.loseContext();
        canvas.remove();
      }

      function restorePoster(event: Event) {
        event.preventDefault();
        dispose();
      }

      async function start() {
        const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
        gl = context;
        if (!context) {
          dispose();
          return;
        }
        canvas.addEventListener("webglcontextlost", restorePoster);
        mount.prepend(canvas);
        const [{ createCoffeeScene }, { gsap }, { ScrollTrigger }] = await Promise.all([
          import("./coffeeScene"), import("gsap"), import("gsap/ScrollTrigger"),
        ]);
        signal.throwIfAborted();
        const model = await createCoffeeScene(canvas, context, mount, signal);
        if (signal.aborted) {
          model.dispose();
          return;
        }
        scene = model;
        gsap.registerPlugin(ScrollTrigger);
        let craftEnd = 0;
        const draw = (scroll: number, start: number, end: number) => {
          if (document.hidden || signal.aborted) return;
          const craft = gsap.utils.clamp(0, 1, (scroll - start) / Math.max(1, craftEnd - start));
          const pour = gsap.utils.clamp(0, 1, (scroll - craftEnd) / Math.max(1, end - craftEnd));
          model.render(craft, pour);
          region.style.setProperty("--cream-arrival", gsap.utils.clamp(0, 1, (pour - .86) / .14).toFixed(3));
          if (!region.dataset.live) region.dataset.live = "true";
        };
        const trigger = ScrollTrigger.create({
          trigger: region,
          start: () => {
            const top = region.getBoundingClientRect().top + window.scrollY;
            const stacked = getComputedStyle(region).display === "block";
            return stacked ? Math.max(0, top + intro.offsetHeight - window.innerHeight * 0.43) : 0;
          },
          end: () => {
            const rail = surface.parentElement;
            const railBottom = rail ? rail.offsetHeight + (parseFloat(getComputedStyle(rail).top) || 0) : 0;
            const visibleRail = Math.max(railBottom, window.innerHeight * .55);
            craftEnd = finalChapter.getBoundingClientRect().top + window.scrollY - visibleRail;
            return Math.min(ScrollTrigger.maxScroll(window), region.getBoundingClientRect().bottom + window.scrollY - visibleRail);
          },
          onUpdate: self => draw(self.scroll(), self.start, self.end),
          onRefresh: self => draw(self.scroll(), self.start, self.end),
        });
        const resume = () => draw(trigger.scroll(), trigger.start, trigger.end);
        document.addEventListener("visibilitychange", resume);
        detachTimeline = () => {
          document.removeEventListener("visibilitychange", resume);
          trigger.kill();
        };
        resize = new ResizeObserver(() => {
          cancelAnimationFrame(frameRequest);
          frameRequest = requestAnimationFrame(() => trigger.refresh());
        });
        resize.observe(surface);
        resize.observe(region);
        resume();
      }

      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        void image.decode().catch(() => {}).then(() => {
          if (!signal.aborted) {
            frameRequest = requestAnimationFrame(() => void start().catch(error => {
              if (!signal.aborted) console.warn("Espresso study fell back to its poster", error);
              dispose();
            }));
          }
        });
      }, { rootMargin: "240px" });
      observer.observe(surface);
      return dispose;
    }

    function syncPreference() {
      stop();
      if (!preference.matches && region && surface && mount && intro && image && finalChapter) {
        stop = connect(region, surface, mount, intro, image, finalChapter);
      }
    }

    syncPreference();
    preference.addEventListener("change", syncPreference);
    return () => {
      preference.removeEventListener("change", syncPreference);
      stop();
    };
  }, []);

  return (
    <div className="coffee-sequence" ref={sequence}>
      <section className="coffee-origin" ref={origin} aria-labelledby="hero-title">
        <p className="eyebrow"><span className="rule" />The café operating system</p>
        <h1 className="coffee-title" id="hero-title">
          <span className="coffee-line"><span>Great coffee.</span></span>{" "}
          <span className="coffee-line"><em>Greater</em></span>{" "}
          <span className="coffee-line"><span>possibilities.</span></span>
        </h1>
        <p className="intro">From the first order to the last pour, BrewOS brings your café’s orders, baristas, and service together.</p>
        <a className="button" href="#preview">Explore the preview <span aria-hidden="true">↗</span></a>
        <a className="coffee-craft-link" href="#craft"><span aria-hidden="true">↓</span> Explore the craft</a>
      </section>

      <figure className="coffee-rail">
        <div className="coffee-stage" ref={frame}>
          <Image className="coffee-poster" ref={poster} src="/images/espresso-craft-hero.webp" alt="Three-quarter view of the oxblood BrewOS espresso machine with a ceramic cup beneath the group head." width={1250} height={1000} sizes="(max-width: 760px) 100vw, 54vw" loading="eager" fetchPriority="high" />
          <div className="coffee-canvas" ref={layer} aria-hidden="true">
            {parts.map(({ id, name, anchor }) => (
              <span key={id} className="coffee-note" data-part={id} data-anchor={anchor.join(",")}>{name}</span>
            ))}
            <div className="coffee-crema-wipe" />
          </div>
        </div>
        <figcaption><span>The art of coffee</span><span>Espresso study</span></figcaption>
      </figure>

      <section id="craft" className="coffee-craft" aria-labelledby="craft-title" tabIndex={-1}>
        <p className="eyebrow"><span className="rule" />The craft</p>
        <h2 id="craft-title">Precision in <em>every detail.</em></h2>
        <p className="coffee-craft-intro">A great shot starts with the grind. Follow the beans into the basket, then look inside the machine that brings it all together.</p>
        <dl className="coffee-parts">
          {parts.map(({ id, name, description }) => (
            <div key={id}><dt>{name}</dt><dd>{description}</dd></div>
          ))}
        </dl>
      </section>
      <section className="coffee-sip" ref={sip} aria-labelledby="sip-title">
        <p className="eyebrow"><span className="rule" />The first sip</p>
        <h2 id="sip-title">From scan to <em>first sip.</em></h2>
        <a className="coffee-craft-link" href="#first-sip">Try the sample menu <span aria-hidden="true">↓</span></a>
      </section>
    </div>
  );
}
