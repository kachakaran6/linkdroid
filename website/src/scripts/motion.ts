import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";

let activeLenis: Lenis | null = null;
let tickerCallback: ((time: number) => void) | null = null;
let activeMm: gsap.MatchMedia | null = null;
const cleanups: Array<() => void> = [];

export function cleanupMotion(): void {
  while (cleanups.length > 0) {
    const fn = cleanups.pop();
    if (fn) fn();
  }
  if (activeMm) {
    activeMm.revert();
    activeMm = null;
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

function observeOnce(
  target: Element,
  onEnter: () => void,
  options: IntersectionObserverInit = { threshold: 0.15 },
): void {
  if (typeof IntersectionObserver === "undefined") {
    onEnter();
    return;
  }
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        io.disconnect();
        onEnter();
        break;
      }
    }
  }, options);
  io.observe(target);
  cleanups.push(() => io.disconnect());
}

export function initMotion(): void {
  cleanupMotion();

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const saveData = Boolean(
    (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection?.saveData,
  );

  // Videos: respect reduced-motion and Data Saver, and play only when in view
  document
    .querySelectorAll<HTMLVideoElement>("video[data-loop-video]")
    .forEach((video) => {
      video.muted = true;
      video.playsInline = true;
      video.preload = "none";
      if (reducedMotion || saveData) {
        video.pause();
        return;
      }
      if (typeof IntersectionObserver === "undefined") return;
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              void video.play().catch(() => {});
            } else {
              video.pause();
            }
          }
        },
        { threshold: 0.2 },
      );
      io.observe(video);
      cleanups.push(() => {
        io.disconnect();
        video.pause();
      });
    });

  if (reducedMotion) {
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  const finePointer = window.matchMedia(
    "(hover: hover) and (pointer: fine)",
  ).matches;
  const isTouchDevice = window.matchMedia(
    "(hover: none), (pointer: coarse)",
  ).matches;
  const isDesktopPointer = finePointer && !isTouchDevice;

  // Lenis smooth scroll on desktop fine-pointer devices only (never on touch)
  if (isDesktopPointer && window.innerWidth >= 768) {
    void import("lenis").then(({ default: LenisClass }) => {
      if (activeLenis) return;
      const lenis = new LenisClass({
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
    });
  }

  // 1. Hero headline entrance (< 0.6s total, keep opacity=1 for fast LCP)
  const heroWords = gsap.utils.toArray<HTMLElement>("[data-hero-word]");
  if (heroWords.length > 0) {
    gsap.fromTo(
      heroWords,
      { yPercent: 28 },
      { yPercent: 0, duration: 0.42, stagger: 0.03, ease: "power3.out" },
    );
  }

  const mm = gsap.matchMedia();
  activeMm = mm;

  // Desktop (>= 768px + fine pointer, non-touch): pinned scrubbed scenes
  mm.add("(min-width: 768px) and (hover: hover) and (pointer: fine)", () => {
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
      gsap.set(heroScreen, { scale: 0.98, opacity: 0.92 });
      gsap.set(heroToolbar, { y: 6, opacity: 0.9 });
      if (cablePulse) {
        gsap.set(cablePulse, { opacity: 0.85, x: 0 });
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
          { opacity: 1, x: 92, duration: 0.45, ease: "none" },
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

  // Mobile or Touch: single non-pinned hero entrance + lightweight IntersectionObserver card reveals
  mm.add("(max-width: 767px), (hover: none), (pointer: coarse)", () => {
    const heroScene = document.querySelector<HTMLElement>("[data-hero-scene]");
    const heroScreen =
      document.querySelector<HTMLElement>("[data-hero-screen]");
    const heroToolbar = document.querySelector<HTMLElement>(
      "[data-hero-toolbar]",
    );
    const mobilePath = document.querySelector<SVGPathElement>(
      "[data-cable-path-mobile]",
    );
    const mobilePulse = document.querySelector<SVGCircleElement>(
      "[data-cable-pulse-mobile]",
    );
    const desktopPath =
      document.querySelector<SVGPathElement>("[data-cable-path]");
    const desktopPulse =
      document.querySelector<SVGCircleElement>("[data-cable-pulse]");

    if (heroScene && heroScreen && heroToolbar) {
      const useMobileSvg = window.innerWidth < 1024;
      const activePath = useMobileSvg ? mobilePath : desktopPath;
      const activePulse = useMobileSvg ? mobilePulse : desktopPulse;

      if (activePath) {
        const len = activePath.getTotalLength();
        gsap.set(activePath, { strokeDasharray: len, strokeDashoffset: len });
      }
      if (activePulse) {
        gsap.set(activePulse, { opacity: 0, x: 0, y: 0 });
      }
      gsap.set(heroScreen, { opacity: 0.6, scale: 0.97 });
      gsap.set(heroToolbar, { opacity: 0, y: 10 });

      observeOnce(
        heroScene,
        () => {
          const tl = gsap.timeline();
          if (activePath) {
            tl.to(activePath, {
              strokeDashoffset: 0,
              duration: 0.45,
              ease: "power2.out",
            });
          }
          if (activePulse) {
            tl.to(
              activePulse,
              useMobileSvg
                ? { opacity: 1, y: 44, duration: 0.45, ease: "power2.out" }
                : { opacity: 1, x: 92, duration: 0.45, ease: "power2.out" },
              "<",
            );
          }
          tl.to(
            heroScreen,
            { opacity: 1, scale: 1, duration: 0.35, ease: "power2.out" },
            "-=0.15",
          ).to(
            heroToolbar,
            { opacity: 1, y: 0, duration: 0.25, ease: "power2.out" },
            "-=0.15",
          );
        },
        { threshold: 0.12 },
      );
    }

    const revealBlocks = gsap.utils.toArray<HTMLElement>(
      "[data-how-step], [data-bento-card]",
    );
    if (
      revealBlocks.length > 0 &&
      typeof IntersectionObserver !== "undefined"
    ) {
      gsap.set(revealBlocks, { opacity: 0, y: 16 });
      const io = new IntersectionObserver(
        (entries) => {
          const entering: HTMLElement[] = [];
          for (const entry of entries) {
            if (entry.isIntersecting) {
              const target = entry.target as HTMLElement;
              io.unobserve(target);
              entering.push(target);
            }
          }
          if (entering.length > 0) {
            gsap.to(entering, {
              opacity: 1,
              y: 0,
              duration: 0.38,
              stagger: 0.05,
              ease: "power2.out",
            });
          }
        },
        { threshold: 0.1, rootMargin: "0px 0px -6% 0px" },
      );
      revealBlocks.forEach((el) => io.observe(el));
      cleanups.push(() => io.disconnect());
    }
  });

  // Drawing demo inside "Draw on the screen." card (plays once when visible)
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

    observeOnce(
      drawDemo,
      () => {
        const drawTl = gsap.timeline();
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
      },
      { threshold: 0.2 },
    );
  }

  // Privacy diagram line + gentle pulse (runs ONLY while visible in viewport)
  const privacyDiagram = document.querySelector<HTMLElement>(
    "[data-privacy-diagram]",
  );
  const privacyLineDesktop = document.querySelector<SVGLineElement>(
    "[data-privacy-line]",
  );
  const privacyPulseDesktop = document.querySelector<SVGCircleElement>(
    "[data-privacy-pulse]",
  );
  const privacyLineMobile = document.querySelector<SVGLineElement>(
    "[data-privacy-line-mobile]",
  );
  const privacyPulseMobile = document.querySelector<SVGCircleElement>(
    "[data-privacy-pulse-mobile]",
  );

  if (privacyDiagram) {
    const isSmall = window.innerWidth < 640;
    const activeLine = isSmall ? privacyLineMobile : privacyLineDesktop;
    const activePulse = isSmall ? privacyPulseMobile : privacyPulseDesktop;
    const lineLen = isSmall ? 154 : 292;

    if (activeLine) {
      gsap.set(activeLine, {
        strokeDasharray: lineLen,
        strokeDashoffset: lineLen,
      });
      observeOnce(
        privacyDiagram,
        () => {
          gsap.to(activeLine, {
            strokeDashoffset: 0,
            duration: 0.7,
            ease: "power2.out",
          });
        },
        { threshold: 0.2 },
      );
    }

    if (activePulse && typeof IntersectionObserver !== "undefined") {
      const pulseTween = gsap.fromTo(
        activePulse,
        isSmall ? { y: 0, opacity: 0.25 } : { x: 0, opacity: 0.25 },
        isSmall
          ? {
              y: lineLen,
              opacity: 1,
              duration: 2.0,
              repeat: -1,
              ease: "power1.inOut",
              paused: true,
            }
          : {
              x: lineLen,
              opacity: 1,
              duration: 2.2,
              repeat: -1,
              ease: "power1.inOut",
              paused: true,
            },
      );

      const pulseIo = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) pulseTween.play();
            else pulseTween.pause();
          }
        },
        { threshold: 0.05 },
      );
      pulseIo.observe(privacyDiagram);
      cleanups.push(() => {
        pulseIo.disconnect();
        pulseTween.kill();
      });
    }
  }

  // Footer oversized wordmark reveal (keep opacity=1 for AA contrast)
  const footerWordmark = document.querySelector<HTMLElement>(
    "[data-footer-wordmark]",
  );
  if (footerWordmark) {
    gsap.set(footerWordmark, { yPercent: 35 });
    observeOnce(
      footerWordmark,
      () => {
        gsap.to(footerWordmark, {
          yPercent: 0,
          duration: 0.5,
          ease: "power3.out",
        });
      },
      { threshold: 0.1 },
    );
  }

  gsap.utils.toArray<HTMLElement>("[data-count-reveal]").forEach((el) => {
    gsap.set(el, { opacity: 0, y: 6 });
    observeOnce(
      el,
      () => {
        gsap.to(el, {
          opacity: 1,
          y: 0,
          duration: 0.35,
          ease: "power2.out",
        });
      },
      { threshold: 0.1 },
    );
  });

  // Desktop-only pointer micro-interactions (hero parallax, bento spotlight/tilt, magnetic buttons)
  if (isDesktopPointer) {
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
