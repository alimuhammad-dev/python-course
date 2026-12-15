"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { CoffeeScene } from "./coffeeScene";

export default function ConnectedMachine() {
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const surface = frame.current;
    if (!surface || !("IntersectionObserver" in window)) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let disconnect = () => {};

    function observe(target: HTMLDivElement) {
      const controller = new AbortController();
      const { signal } = controller;
      const canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      let scene: CoffeeScene | undefined;
      let onCleanup: (() => void) | undefined;

      function dispose() {
        if (signal.aborted) return;
        controller.abort();
        observer.disconnect();
        onCleanup?.();
        scene?.dispose();
        canvas.remove();
        delete target.dataset.orbitLive;
      }

      async function start() {
        const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
        if (!context) return;
        canvas.addEventListener("webglcontextlost", dispose, { once: true });
        onCleanup = () => canvas.removeEventListener("webglcontextlost", dispose);
        try {
          const [{ createCoffeeScene }, { gsap }, { ScrollTrigger }] = await Promise.all([
            import("./coffeeScene"), import("gsap"), import("gsap/ScrollTrigger"),
          ]);
          signal.throwIfAborted();
          const model = await createCoffeeScene(canvas, context, target, signal);
          if (signal.aborted) {
            model.dispose();
            return;
          }
          scene = model;
          target.append(canvas);
          gsap.registerPlugin(ScrollTrigger);
          const draw = (progress: number) => {
            if (!document.hidden && !signal.aborted) {
              model.render(1, 0, progress);
              target.dataset.orbitLive = "true";
            }
          };
          const trigger = ScrollTrigger.create({
            trigger: target,
            start: "top bottom",
            end: "bottom top",
            onUpdate: self => draw(self.progress),
            onRefresh: self => draw(self.progress),
          });
          const redraw = () => draw(trigger.progress);
          const resize = new ResizeObserver(redraw);
          resize.observe(target);
          document.addEventListener("visibilitychange", redraw);
          onCleanup = () => {
            canvas.removeEventListener("webglcontextlost", dispose);
            document.removeEventListener("visibilitychange", redraw);
            resize.disconnect();
            trigger.kill();
          };
          redraw();
        } finally {
          if (!scene && !context.isContextLost()) context.getExtension("WEBGL_lose_context")?.loseContext();
        }
      }

      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        void start().catch(error => {
          if (!signal.aborted) console.warn("Connected machine fell back to its poster", error);
          dispose();
        });
      });
      observer.observe(target);
      return dispose;
    }

    function sync() {
      disconnect();
      if (!preference.matches && surface) disconnect = observe(surface);
    }

    sync();
    preference.addEventListener("change", sync);
    return () => {
      preference.removeEventListener("change", sync);
      disconnect();
    };
  }, []);

  return (
    <div className="connected-machine" ref={frame}>
      <Image src="/images/espresso-craft-hero.webp" alt="The BrewOS espresso machine with a ceramic cup beneath its group head."
        width={1250} height={1000} sizes="(max-width: 760px) 90vw, 48vw" />
    </div>
  );
}
