import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

let activeLenis: Lenis | null = null;
let tickerCallback: ((time: number) => void) | null = null;
const cleanups: Array<() => void> = [];

export function cleanupMotion(): void {
  while (cleanups.length > 0) {
    const fn = cleanups.pop();
    if (fn) fn();
  }
  if (tickerCallback) {
    gsap.ticker.remove(tickerCallback);
    tickerCallback = null;
  }
  if (activeLenis) {
    activeLenis.destroy();
    activeLenis = null;
  }
  ScrollTrigger.getAll().forEach((t) => t.kill());
}

export function initMotion(): void {
  cleanupMotion();

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  if (reducedMotion) {
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  const finePointer = window.matchMedia(
    "(hover: hover) and (pointer: fine)",
  ).matches;

  // Lenis smooth scroll without hijacking keyboard or anchor behavior
  const lenis = new Lenis({
    duration: 1.05,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });
  activeLenis = lenis;
  lenis.on("scroll", ScrollTrigger.update);

  tickerCallback = (time: number) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(tickerCallback);
  gsap.ticker.lagSmoothing(0);

  // 1. Hero headline entrance (< 1.2s total, transform/opacity only)
  const heroWords = gsap.utils.toArray<HTMLElement>("[data-hero-word]");
  if (heroWords.length > 0) {
    const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
    intro.fromTo(
      heroWords,
      { yPercent: 110, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.55, stagger: 0.04 },
    );
    intro.fromTo(
      "[data-hero-sub], [data-hero-actions], [data-hero-meta]",
      { y: 14, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.42, stagger: 0.07 },
      "-=0.28",
    );
  }

  const mm = gsap.matchMedia();

  // Desktop (>= 768px): pinned scrubbed scenes
  mm.add("(min-width: 768px)", () => {
    // 8.1 Hero device scene
    const heroScene = document.querySelector<HTMLElement>("[data-hero-scene]");
    const cablePath =
      document.querySelector<SVGPathElement>("[data-cable-path]");
    const cablePulse =
      document.querySelector<SVGCircleElement>("[data-cable-pulse]");
    const heroScreen =
      document.querySelector<HTMLElement>("[data-hero-screen]");
    const heroToolbar = document.querySelector<HTMLElement>(
      "[data-hero-toolbar]",
    );
    const heroGlow = document.querySelector<HTMLElement>("[data-hero-glow]");

    if (heroScene && cablePath && heroScreen && heroToolbar) {
      const length = cablePath.getTotalLength();
      gsap.set(cablePath, {
        strokeDasharray: length,
        strokeDashoffset: length,
      });
      gsap.set(heroScreen, { scale: 0.96, opacity: 0.85 });
      gsap.set(heroToolbar, { y: 16, opacity: 0 });
      if (cablePulse) {
        gsap.set(cablePulse, { opacity: 0, x: 0 });
      }

      const heroTl = gsap.timeline({
        scrollTrigger: {
          trigger: heroScene,
          start: "top 18%",
          end: "+=140%",
          scrub: 0.5,
          pin: true,
          anticipatePin: 1,
        },
      });

      heroTl
        .to(cablePath, { strokeDashoffset: 0, duration: 0.45, ease: "none" })
        .to(
          cablePulse,
          { opacity: 1, x: 196, duration: 0.45, ease: "none" },
          "<",
        )
        .to(
          heroScreen,
          { scale: 1, opacity: 1, duration: 0.35, ease: "power2.out" },
          "-=0.1",
        )
        .to(
          heroToolbar,
          { y: 0, opacity: 1, duration: 0.25, ease: "power2.out" },
          "-=0.15",
        );

      if (heroGlow) {
        heroTl.to(heroGlow, { opacity: 0.55, duration: 0.3 }, "<");
      }
    }

    // 8.2 How it works pinned rail + visual emphasis
    const howContainer = document.querySelector<HTMLElement>(
      "[data-how-container]",
    );
    const railFill = document.querySelector<HTMLElement>(
      "[data-how-rail-fill]",
    );
    const howSteps = gsap.utils.toArray<HTMLElement>("[data-how-step]");
    const howVisuals = gsap.utils.toArray<HTMLElement>("[data-how-visual]");

    if (howContainer && railFill) {
      gsap.set(railFill, { scaleY: 0.15 });
      gsap.to(railFill, {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: howContainer,
          start: "top 30%",
          end: "bottom 75%",
          scrub: 0.4,
        },
      });

      howSteps.forEach((step, idx) => {
        const visual = howVisuals[idx];
        if (!visual) return;
        ScrollTrigger.create({
          trigger: step,
          start: "top 58%",
          end: "bottom 42%",
          onToggle: (self) => {
            gsap.to(visual, {
              opacity: self.isActive ? 1 : 0.62,
              scale: self.isActive ? 1 : 0.985,
              duration: 0.24,
              ease: "power2.out",
            });
          },
        });
      });
    }
  });

  // Mobile (< 768px): light stacked reveals only
  mm.add("(max-width: 767px)", () => {
    const blocks = gsap.utils.toArray<HTMLElement>(
      "[data-how-step], [data-bento-card]",
    );
    blocks.forEach((block) => {
      gsap.fromTo(
        block,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          ease: "power2.out",
          scrollTrigger: {
            trigger: block,
            start: "top 88%",
            once: true,
          },
        },
      );
    });
  });

  // 8.4 Drawing demo inside "Draw on the screen." card
  const drawDemo = document.querySelector<SVGSVGElement>("[data-draw-demo]");
  const drawStroke =
    document.querySelector<SVGPathElement>("[data-draw-stroke]");
  const drawLaser =
    document.querySelector<SVGCircleElement>("[data-draw-laser]");
  const drawRipple =
    document.querySelector<SVGCircleElement>("[data-draw-ripple]");
  if (drawDemo && drawStroke && drawLaser && drawRipple) {
    const strokeLen = drawStroke.getTotalLength();
    gsap.set(drawStroke, {
      strokeDasharray: strokeLen,
      strokeDashoffset: strokeLen,
    });
    gsap.set(drawLaser, { opacity: 0 });
    gsap.set(drawRipple, { scale: 0.4, opacity: 0, transformOrigin: "center" });

    const drawTl = gsap.timeline({
      scrollTrigger: {
        trigger: drawDemo,
        start: "top 80%",
        once: true,
      },
    });

    drawTl
      .to(drawRipple, {
        scale: 1.6,
        opacity: 0.85,
        duration: 0.35,
        ease: "power2.out",
      })
      .to(drawRipple, { opacity: 0, duration: 0.25 })
      .to(
        drawStroke,
        { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut" },
        "<",
      )
      .to(drawLaser, { opacity: 1, duration: 0.12 }, "<")
      .to(
        drawLaser,
        {
          x: 170,
          y: -52,
          duration: 0.9,
          ease: "power2.inOut",
        },
        "<",
      )
      .to(drawLaser, { opacity: 0, duration: 0.3 });
  }

  // 8.5 Privacy diagram line + gentle pulse
  const privacyDiagram = document.querySelector<HTMLElement>(
    "[data-privacy-diagram]",
  );
  const privacyLine = document.querySelector<SVGLineElement>(
    "[data-privacy-line]",
  );
  const privacyPulse = document.querySelector<SVGCircleElement>(
    "[data-privacy-pulse]",
  );
  if (privacyDiagram && privacyLine && privacyPulse) {
    const lineLen = 292;
    gsap.set(privacyLine, {
      strokeDasharray: lineLen,
      strokeDashoffset: lineLen,
    });
    gsap.to(privacyLine, {
      strokeDashoffset: 0,
      duration: 0.8,
      ease: "power2.out",
      scrollTrigger: {
        trigger: privacyDiagram,
        start: "top 80%",
        once: true,
      },
    });
    gsap.fromTo(
      privacyPulse,
      { x: 0, opacity: 0.2 },
      {
        x: 292,
        opacity: 1,
        duration: 2.2,
        repeat: -1,
        ease: "power1.inOut",
      },
    );
  }

  // 8.6 Footer oversized wordmark reveal + count fades
  const footerWordmark = document.querySelector<HTMLElement>(
    "[data-footer-wordmark]",
  );
  if (footerWordmark) {
    gsap.fromTo(
      footerWordmark,
      { yPercent: 45, opacity: 0.1 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.65,
        ease: "power3.out",
        scrollTrigger: {
          trigger: footerWordmark,
          start: "top 95%",
          once: true,
        },
      },
    );
  }

  gsap.utils.toArray<HTMLElement>("[data-count-reveal]").forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 6 },
      {
        opacity: 1,
        y: 0,
        duration: 0.4,
        ease: "power2.out",
        scrollTrigger: {
          trigger: el,
          start: "top 90%",
          once: true,
        },
      },
    );
  });

  // Desktop-only pointer micro-interactions (hero parallax, bento spotlight/tilt, magnetic buttons)
  if (finePointer) {
    const heroPhone = document.querySelector<HTMLElement>("[data-hero-phone]");
    const heroLaptop =
      document.querySelector<HTMLElement>("[data-hero-laptop]");
    const heroScene = document.querySelector<HTMLElement>("[data-hero-scene]");
    if (heroScene && heroPhone && heroLaptop) {
      const onHeroMove = (e: PointerEvent) => {
        const rect = heroScene.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        gsap.to(heroPhone, {
          x: nx * -6,
          y: ny * -5,
          duration: 0.4,
          overwrite: "auto",
        });
        gsap.to(heroLaptop, {
          x: nx * 6,
          y: ny * 5,
          duration: 0.4,
          overwrite: "auto",
        });
      };
      const onHeroLeave = () => {
        gsap.to([heroPhone, heroLaptop], {
          x: 0,
          y: 0,
          duration: 0.5,
          overwrite: "auto",
        });
      };
      heroScene.addEventListener("pointermove", onHeroMove);
      heroScene.addEventListener("pointerleave", onHeroLeave);
      cleanups.push(() => {
        heroScene.removeEventListener("pointermove", onHeroMove);
        heroScene.removeEventListener("pointerleave", onHeroLeave);
      });
    }

    document
      .querySelectorAll<HTMLElement>("[data-bento-card]")
      .forEach((card) => {
        const media = card.querySelector<HTMLElement>("[data-bento-media]");
        const onMove = (e: PointerEvent) => {
          const rect = card.getBoundingClientRect();
          const rx = e.clientX - rect.left;
          const ry = e.clientY - rect.top;
          card.style.setProperty("--spot-x", `${rx}px`);
          card.style.setProperty("--spot-y", `${ry}px`);
          const nx = rx / rect.width - 0.5;
          const ny = ry / rect.height - 0.5;
          gsap.to(card, {
            rotateY: nx * 3,
            rotateX: -ny * 3,
            transformPerspective: 900,
            duration: 0.3,
            overwrite: "auto",
          });
          if (media) {
            gsap.to(media, {
              x: nx * 8,
              y: ny * 8,
              duration: 0.3,
              overwrite: "auto",
            });
          }
        };
        const onLeave = () => {
          gsap.to(card, {
            rotateX: 0,
            rotateY: 0,
            duration: 0.45,
            overwrite: "auto",
          });
          if (media) {
            gsap.to(media, { x: 0, y: 0, duration: 0.45, overwrite: "auto" });
          }
        };
        card.addEventListener("pointermove", onMove);
        card.addEventListener("pointerleave", onLeave);
        cleanups.push(() => {
          card.removeEventListener("pointermove", onMove);
          card.removeEventListener("pointerleave", onLeave);
        });
      });

    document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((btn) => {
      const onMove = (e: PointerEvent) => {
        const rect = btn.getBoundingClientRect();
        const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
        const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
        const clampedX = Math.max(-6, Math.min(6, dx));
        const clampedY = Math.max(-6, Math.min(6, dy));
        gsap.to(btn, {
          x: clampedX,
          y: clampedY,
          duration: 0.25,
          overwrite: "auto",
        });
      };
      const onLeave = () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.35, overwrite: "auto" });
      };
      btn.addEventListener("pointermove", onMove);
      btn.addEventListener("pointerleave", onLeave);
      cleanups.push(() => {
        btn.removeEventListener("pointermove", onMove);
        btn.removeEventListener("pointerleave", onLeave);
      });
    });
  }

  window.addEventListener("pagehide", cleanupMotion, { once: true });
}
