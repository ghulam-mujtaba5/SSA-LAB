"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ShieldCheck,
  Cpu,
  Database,
  FileCode2,
  BookOpenCheck,
  Sparkles,
  Check,
} from "lucide-react";
import styles from "./AcademicPipelineHero.module.css";

const EASE = [0.22, 1, 0.36, 1];
const BRIEF_TEXT = "git clone & cve_parse_patch()";
const CYCLE_MS = 5400;
const ENTRANCE_SETTLE_MS = 850;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const DEFAULT_WIRES = {
  width: 720,
  height: 440,
  inPath: "M 196 220 C 238 220, 260 220, 294 220",
  toolsPath: "M 426 192 C 462 146, 488 94, 522 82",
  pubsPath: "M 426 220 C 464 220, 488 220, 522 220",
  impactPath: "M 426 248 C 462 294, 488 346, 522 358",
};

const STAGES = [
  {
    id: "all",
    label: "Complete Pipeline",
    desc: "",
  },
  {
    id: "input",
    label: "1. Source Evidence",
    desc: "Indexing 152K+ repositories, patch files & CVE vulnerability benchmarks",
  },
  {
    id: "core",
    label: "2. SSA Core Engine",
    desc: "Static and dynamic analysis, clone detection, identifier renaming & obfuscation parsing",
  },
  {
    id: "tools",
    label: "3. Security Tools",
    desc: "SQVDT, VCIPR & DroidMD vulnerability detection platforms",
  },
  {
    id: "publications",
    label: "4. Publications",
    desc: "High-impact Q1 journal papers (Applied Soft Computing, IEEE, IJICS)",
  },
  {
    id: "alumni",
    label: "5. Innovation & Impact",
    desc: "Practical contribution to researchers, developers, industry, and society — BS, MS & PhD Security Platforms",
  },
];

function getBoxInContainer(el, container) {
  const er = el.getBoundingClientRect();
  const cr = container.getBoundingClientRect();
  const left = er.left - cr.left;
  const top = er.top - cr.top;
  const w = er.width;
  const h = er.height;
  return {
    left,
    right: left + w,
    top,
    bottom: top + h,
    cx: left + w / 2,
    cy: top + h / 2,
    w,
    h,
  };
}

function cubicH(x1, y1, x2, y2, pull = 0.52) {
  const span = Math.max(0, x2 - x1);
  const dx = Math.min(span * 0.65, Math.max(10, span * pull));
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${(x1 + dx).toFixed(1)} ${y1.toFixed(1)}, ${(x2 - dx).toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

function cubicV(x1, y1, x2, y2, pull = 0.54) {
  const span = Math.max(0, y2 - y1);
  const dy = Math.min(span * 0.65, Math.max(10, span * pull));
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${(y1 + dy).toFixed(1)}, ${x2.toFixed(1)} ${(y2 - dy).toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

function easeOutCubic(x) {
  const t = Math.min(1, Math.max(0, x));
  return 1 - Math.pow(1 - t, 3);
}

function windowProgress(phase, start, end) {
  if (phase <= start) return 0;
  if (phase >= end) return 1;
  return (phase - start) / (end - start);
}

function pulseOpacity(phase, start, end) {
  if (phase < start || phase > end) return 0;
  const fade = Math.min(0.05, (end - start) * 0.16);
  if (phase < start + fade) return (phase - start) / fade;
  if (phase > end - fade) return (end - phase) / fade;
  return 1;
}

/** Stationary slot wrapper (for exact wire measurements) + inner floating card. */
function FloatCard({
  delay,
  floatDuration,
  isActive,
  isDimmed,
  slotRef,
  className,
  onClick,
  children,
}) {
  const reduceMotion = useReducedMotion();

  return (
    <div ref={slotRef} className={`${styles.cardSlot} ${className || ""}`}>
      <motion.div
        className={`${styles.card} ${isActive ? styles.cardActive : ""} ${
          isDimmed ? styles.cardDimmed : ""
        }`}
        initial={
          reduceMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.98 }
        }
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, delay, ease: EASE }}
        onClick={onClick}
      >
        <motion.div
          animate={reduceMotion ? undefined : { y: [0, -3, 0] }}
          transition={
            reduceMotion
              ? undefined
              : {
                  duration: floatDuration,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: delay + 0.5,
                }
          }
          className={styles.cardInner}
        >
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}

/**
 * SSA Security Research Pipeline Hero — "from source evidence to impact":
 * source repositories & CVEs flow into the SSA Core Engine and fan out into
 * security detection tools, Q1 publications, and supervised research impact.
 *
 * Key engineering invariants:
 * 1. SVG wires are computed from the live slot rects via ResizeObserver so
 *    wires attach cleanly to card/core edges across desktop, tablet, and mobile.
 * 2. One unified requestAnimationFrame clock updates SVG pulse positions,
 *    typed evidence command, core surge, chip highlights, and arrival payoff
 *    in lockstep with zero React re-renders and zero cross-engine drift.
 * 3. A single unified parallax wrapper prevents wires from detaching from cards.
 */
export default function AcademicPipelineHero() {
  const reduceMotion = useReducedMotion();
  const [activeStage, setActiveStage] = useState("all");
  const activeStageRef = useRef("all");
  activeStageRef.current = activeStage;

  const barHeights = [14, 22, 18, 28, 36];

  const [wires, setWires] = useState(DEFAULT_WIRES);

  // Stationary layout & slot refs (unaffected by framer transforms)
  const canvasRef = useRef(null);
  const inputSlotRef = useRef(null);
  const coreWrapRef = useRef(null);
  const coreBoxSlotRef = useRef(null);
  const toolsSlotRef = useRef(null);
  const pubsSlotRef = useRef(null);
  const impactSlotRef = useRef(null);

  // Animated DOM refs driven by the single master RAF clock
  const pathInRef = useRef(null);
  const pathToolsRef = useRef(null);
  const pathPubsRef = useRef(null);
  const pathImpactRef = useRef(null);

  const pulseInDotRef = useRef(null);
  const pulseInHaloRef = useRef(null);
  const pulseToolsDotRef = useRef(null);
  const pulseToolsHaloRef = useRef(null);
  const pulsePubsDotRef = useRef(null);
  const pulsePubsHaloRef = useRef(null);
  const pulseImpactDotRef = useRef(null);
  const pulseImpactHaloRef = useRef(null);

  const typedTextRef = useRef(null);
  const coreGlowRef = useRef(null);
  const coreBoxRef = useRef(null);
  const chipStaticRef = useRef(null);
  const chipDynamicRef = useRef(null);
  const chipClonesRef = useRef(null);
  const checkToolsRef = useRef(null);
  const checkPubsRef = useRef(null);
  const barHotInnerRef = useRef(null);

  // Subtle unified parallax on the whole diagram (never detaches wires from cards)
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 55, damping: 22 });
  const sy = useSpring(my, { stiffness: 55, damping: 22 });
  const diagramX = useTransform(sx, (v) => v * 7);
  const diagramY = useTransform(sy, (v) => v * 5);

  useEffect(() => {
    if (
      reduceMotion ||
      (typeof window !== "undefined" &&
        window.matchMedia("(pointer: coarse)").matches)
    ) {
      return;
    }
    const onMove = (e) => {
      mx.set((e.clientX / window.innerWidth) * 2 - 1);
      my.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    const onLeave = () => {
      mx.set(0);
      my.set(0);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [reduceMotion, mx, my]);

  const measureWires = useCallback(() => {
    const canvas = canvasRef.current;
    const inputEl = inputSlotRef.current;
    const coreWrapEl = coreWrapRef.current;
    const coreEl = coreBoxSlotRef.current;
    const toolsEl = toolsSlotRef.current;
    const pubsEl = pubsSlotRef.current;
    const impactEl = impactSlotRef.current;
    if (
      !canvas ||
      !inputEl ||
      !coreWrapEl ||
      !coreEl ||
      !toolsEl ||
      !pubsEl ||
      !impactEl
    ) {
      return;
    }

    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    if (cw < 40 || ch < 40) return;

    const input = getBoxInContainer(inputEl, canvas);
    const coreWrap = getBoxInContainer(coreWrapEl, canvas);
    const core = getBoxInContainer(coreEl, canvas);
    const tools = getBoxInContainer(toolsEl, canvas);
    const pubs = getBoxInContainer(pubsEl, canvas);
    const impact = getBoxInContainer(impactEl, canvas);

    const isVertical = core.cy > input.bottom + 4;

    if (isVertical) {
      // Mobile vertical pipeline: top evidence -> core (bottom wires exit below chips) -> 2+1 grid
      const outY = coreWrap.bottom + 2;
      const inPath = cubicV(input.cx, input.bottom, core.cx, core.top, 0.5);
      const toolsPath = cubicV(
        coreWrap.left + coreWrap.w * 0.25,
        outY,
        tools.cx,
        tools.top,
        0.52
      );
      const pubsPath = cubicV(
        coreWrap.left + coreWrap.w * 0.75,
        outY,
        pubs.cx,
        pubs.top,
        0.52
      );
      const impactPath = cubicV(
        coreWrap.cx,
        outY,
        impact.cx,
        impact.top,
        0.45
      );
      setWires({ width: cw, height: ch, inPath, toolsPath, pubsPath, impactPath });
    } else {
      // Desktop / tablet 3-column horizontal pipeline
      const inPath = cubicH(input.right, input.cy, core.left, core.cy, 0.5);
      const toolsPath = cubicH(
        core.right,
        core.top + core.h * 0.28,
        tools.left,
        tools.cy,
        0.52
      );
      const pubsPath = cubicH(core.right, core.cy, pubs.left, pubs.cy, 0.5);
      const impactPath = cubicH(
        core.right,
        core.top + core.h * 0.72,
        impact.left,
        impact.cy,
        0.52
      );
      setWires({ width: cw, height: ch, inPath, toolsPath, pubsPath, impactPath });
    }
  }, []);

  useIsomorphicLayoutEffect(() => {
    measureWires();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ro = new ResizeObserver(() => measureWires());
    ro.observe(canvas);
    window.addEventListener("resize", measureWires);
    let cancelled = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) measureWires();
      });
    }
    return () => {
      cancelled = true;
      ro.disconnect();
      window.removeEventListener("resize", measureWires);
    };
  }, [measureWires]);

  // Unified master animation loop (zero React re-renders, paused offscreen or on reduced motion)
  useEffect(() => {
    if (reduceMotion) {
      if (typedTextRef.current) {
        typedTextRef.current.textContent = BRIEF_TEXT;
      }
      return;
    }

    let rafId = 0;
    let isVisible = true;
    const mountTime = performance.now();
    let lastChars = -1;

    const movePulse = (pathEl, dotEl, haloEl, phase, start, end, enabled) => {
      if (!pathEl || !dotEl || !haloEl) return;
      if (!enabled) {
        dotEl.setAttribute("opacity", "0");
        haloEl.setAttribute("opacity", "0");
        return;
      }
      const op = pulseOpacity(phase, start, end);
      if (op <= 0.005) {
        dotEl.setAttribute("opacity", "0");
        haloEl.setAttribute("opacity", "0");
        return;
      }
      const len = pathEl.getTotalLength();
      if (len <= 0) return;
      const t = easeOutCubic(windowProgress(phase, start, end));
      const pt = pathEl.getPointAtLength(t * len);
      const cx = pt.x.toFixed(1);
      const cy = pt.y.toFixed(1);
      dotEl.setAttribute("cx", cx);
      dotEl.setAttribute("cy", cy);
      dotEl.setAttribute("opacity", op.toFixed(2));
      haloEl.setAttribute("cx", cx);
      haloEl.setAttribute("cy", cy);
      haloEl.setAttribute("opacity", (op * 0.34).toFixed(2));
    };

    const toggleActiveAttr = (el, active) => {
      if (!el) return;
      if (active) {
        el.setAttribute("data-active", "true");
      } else {
        el.removeAttribute("data-active");
      }
    };

    const tick = (now) => {
      if (!isVisible || document.hidden) {
        rafId = 0;
        return;
      }

      const elapsed = now - mountTime - ENTRANCE_SETTLE_MS;
      if (elapsed < 0) {
        if (lastChars !== 0 && typedTextRef.current) {
          typedTextRef.current.textContent = "";
          lastChars = 0;
        }
        rafId = requestAnimationFrame(tick);
        return;
      }

      const phase = (elapsed % CYCLE_MS) / CYCLE_MS;
      const stage = activeStageRef.current;

      // 1. Source evidence command typing: 0.00 -> 0.30, holds 0.30 -> 0.92, clears 0.92 -> 0.98
      let targetChars = BRIEF_TEXT.length;
      if (phase < 0.3) {
        targetChars = Math.round((phase / 0.3) * BRIEF_TEXT.length);
      } else if (phase > 0.92) {
        targetChars = Math.max(
          0,
          Math.round(((0.98 - phase) / 0.06) * BRIEF_TEXT.length)
        );
      }
      if (targetChars !== lastChars && typedTextRef.current) {
        typedTextRef.current.textContent = BRIEF_TEXT.slice(0, targetChars);
        lastChars = targetChars;
      }

      // 2. Input wire pulse: 0.10 -> 0.48
      const inEnabled = stage === "all" || stage === "input" || stage === "core";
      movePulse(
        pathInRef.current,
        pulseInDotRef.current,
        pulseInHaloRef.current,
        phase,
        0.1,
        0.48,
        inEnabled
      );

      // 3. Core energy surge when evidence docks: 0.44 -> 0.66
      const coreArrival = pulseOpacity(phase, 0.44, 0.66);
      if (coreGlowRef.current) {
        const gScale = 0.92 + coreArrival * 0.22;
        const gOpacity = 0.42 + coreArrival * 0.58;
        coreGlowRef.current.style.opacity = gOpacity.toFixed(2);
        coreGlowRef.current.style.transform = `translateX(-50%) scale(${gScale.toFixed(3)})`;
      }
      if (coreBoxRef.current) {
        const bScale = 1 + coreArrival * 0.035;
        coreBoxRef.current.style.transform = `scale(${bScale.toFixed(3)})`;
        toggleActiveAttr(
          coreBoxRef.current,
          coreArrival > 0.35 || stage === "core"
        );
      }

      // 4. Sequential chip work: static -> dynamic -> clones
      toggleActiveAttr(chipStaticRef.current, phase >= 0.46 && phase <= 0.56);
      toggleActiveAttr(chipDynamicRef.current, phase >= 0.52 && phase <= 0.62);
      toggleActiveAttr(chipClonesRef.current, phase >= 0.58 && phase <= 0.68);

      // 5. Three output wire pulses fanning out in lockstep (subtle organic stagger)
      movePulse(
        pathToolsRef.current,
        pulseToolsDotRef.current,
        pulseToolsHaloRef.current,
        phase,
        0.58,
        0.9,
        stage === "all" || stage === "tools" || stage === "core"
      );
      movePulse(
        pathPubsRef.current,
        pulsePubsDotRef.current,
        pulsePubsHaloRef.current,
        phase,
        0.6,
        0.92,
        stage === "all" || stage === "publications" || stage === "core"
      );
      movePulse(
        pathImpactRef.current,
        pulseImpactDotRef.current,
        pulseImpactHaloRef.current,
        phase,
        0.62,
        0.94,
        stage === "all" || stage === "alumni" || stage === "core"
      );

      // 6. Destination card dock payoff
      toggleActiveAttr(checkToolsRef.current, phase >= 0.87 && phase <= 0.97);
      toggleActiveAttr(checkPubsRef.current, phase >= 0.89 && phase <= 0.99);

      if (barHotInnerRef.current) {
        const barPulse = pulseOpacity(phase, 0.9, 0.99);
        const sy = 1 + barPulse * 0.14;
        barHotInnerRef.current.style.transform = `scaleY(${sy.toFixed(3)})`;
      }

      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) startLoop();
      },
      { threshold: 0.05 }
    );
    if (canvasRef.current) io.observe(canvasRef.current);

    const onVisibility = () => {
      if (!document.hidden) startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    startLoop();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduceMotion]);

  const toggleStage = (stageId) => {
    setActiveStage((prev) => (prev === stageId ? "all" : stageId));
  };

  const activeStageInfo = STAGES.find((s) => s.id === activeStage);
  const isStageSelected = activeStage !== "all";

  const wireList = [
    {
      key: "input",
      d: wires.inPath,
      ref: pathInRef,
      delay: 0.55,
      highlighted:
        activeStage === "all" ||
        activeStage === "input" ||
        activeStage === "core",
    },
    {
      key: "tools",
      d: wires.toolsPath,
      ref: pathToolsRef,
      delay: 0.67,
      highlighted:
        activeStage === "all" ||
        activeStage === "tools" ||
        activeStage === "core",
    },
    {
      key: "publications",
      d: wires.pubsPath,
      ref: pathPubsRef,
      delay: 0.77,
      highlighted:
        activeStage === "all" ||
        activeStage === "publications" ||
        activeStage === "core",
    },
    {
      key: "alumni",
      d: wires.impactPath,
      ref: pathImpactRef,
      delay: 0.87,
      highlighted:
        activeStage === "all" ||
        activeStage === "alumni" ||
        activeStage === "core",
    },
  ];

  return (
    <div className={styles.pipelineWrapper}>
      {/* Interactive Stage Selector Bar */}
      <div className={styles.stageTabsRow} aria-label="Pipeline Stage Selector">
        {STAGES.map((stage) => (
          <button
            key={stage.id}
            type="button"
            aria-pressed={activeStage === stage.id}
            className={`${styles.stageTab} ${
              activeStage === stage.id ? styles.stageTabActive : ""
            }`}
            onClick={() => setActiveStage(stage.id)}
          >
            {stage.label}
          </button>
        ))}
      </div>

      {/* Unified Parallax Canvas */}
      <div
        className={styles.canvasWrap}
        aria-label="SSA Security Research Pipeline Diagram"
      >
        <motion.div
          className={styles.parallaxLayer}
          style={{ x: diagramX, y: diagramY }}
        >
          <div ref={canvasRef} className={styles.canvas}>
            {/* Precision SVG wire & pulse layer */}
            <svg
              className={styles.wires}
              viewBox={`0 0 ${wires.width} ${wires.height}`}
              preserveAspectRatio="none"
            >
              {wireList.map(({ key, d, ref, delay, highlighted }) => (
                <motion.path
                  key={key}
                  ref={ref}
                  className={`${styles.wirePath} ${
                    highlighted ? styles.wireHighlighted : styles.wireDimmed
                  }`}
                  d={d}
                  initial={
                    reduceMotion ? false : { pathLength: 0, opacity: 0 }
                  }
                  animate={{
                    pathLength: 1,
                    opacity: highlighted ? 1 : 0.25,
                  }}
                  transition={{ duration: 0.75, delay, ease: EASE }}
                />
              ))}

              {!reduceMotion && (
                <>
                  <circle
                    ref={pulseInHaloRef}
                    className={styles.pulseHalo}
                    r={9.5}
                    opacity="0"
                  />
                  <circle
                    ref={pulseInDotRef}
                    className={styles.pulseDot}
                    r={4}
                    opacity="0"
                  />

                  <circle
                    ref={pulseToolsHaloRef}
                    className={styles.pulseHalo}
                    r={8.5}
                    opacity="0"
                  />
                  <circle
                    ref={pulseToolsDotRef}
                    className={styles.pulseDot}
                    r={3.5}
                    opacity="0"
                  />

                  <circle
                    ref={pulsePubsHaloRef}
                    className={styles.pulseHalo}
                    r={8.5}
                    opacity="0"
                  />
                  <circle
                    ref={pulsePubsDotRef}
                    className={styles.pulseDot}
                    r={3.5}
                    opacity="0"
                  />

                  <circle
                    ref={pulseImpactHaloRef}
                    className={styles.pulseHalo}
                    r={8.5}
                    opacity="0"
                  />
                  <circle
                    ref={pulseImpactDotRef}
                    className={styles.pulseDot}
                    r={3.5}
                    opacity="0"
                  />
                </>
              )}
            </svg>

            {/* Column 1 / Row 1: Source Evidence */}
            <div className={styles.colInput}>
              <FloatCard
                delay={0.35}
                floatDuration={6.5}
                isActive={isStageSelected && activeStage === "input"}
                isDimmed={isStageSelected && activeStage !== "input"}
                className={styles.cardInput}
                slotRef={inputSlotRef}
                onClick={() => toggleStage("input")}
              >
                <div className={styles.cardHeader}>
                  <Database size={15} className={styles.cardIcon} />
                  <strong className={styles.cardTitle}>Source Evidence</strong>
                  <span className={styles.cardMeta}>INPUT</span>
                </div>
                <div className={styles.typedWrap}>
                  <span ref={typedTextRef} className={styles.typedText}>
                    {reduceMotion ? BRIEF_TEXT : ""}
                  </span>
                  {!reduceMotion && <span className={styles.typedCaret} />}
                </div>
                <p className={styles.cardBody}>
                  152,823+ Open Source Repositories
                </p>
              </FloatCard>
            </div>

            {/* Column 2 / Row 2: SSA Core Engine */}
            <div className={styles.colCore}>
              <div
                ref={coreWrapRef}
                className={`${styles.coreWrap} ${
                  isStageSelected && activeStage !== "core"
                    ? styles.coreDimmed
                    : ""
                }`}
                onClick={() => toggleStage("core")}
              >
                <motion.div
                  className={styles.coreInner}
                  initial={
                    reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.45, ease: EASE }}
                >
                  <span ref={coreGlowRef} className={styles.coreGlow} />
                  <div ref={coreBoxSlotRef} className={styles.coreBoxSlot}>
                    <span className={styles.coreOrbit} />
                    <div
                      ref={coreBoxRef}
                      className={`${styles.coreBox} ${
                        isStageSelected && activeStage === "core"
                          ? styles.coreBoxSelected
                          : ""
                      }`}
                    >
                      <div className={styles.coreBoxHeader}>
                        <Cpu size={15} color="#42c4e8" />
                        <strong className={styles.coreTitle}>
                          SSA Core Engine
                        </strong>
                        <span className={styles.dotLive} />
                      </div>
                      <p className={styles.coreBody}>
                        Static &amp; Dynamic Analysis · Vulnerability Scanning
                      </p>
                      <div className={styles.coreBadge}>
                        <ShieldCheck size={12} /> 324B+ Lines Indexed
                      </div>
                    </div>
                  </div>
                  <span className={styles.agentChips}>
                    <span ref={chipStaticRef} className={styles.agentChip}>
                      static
                    </span>
                    <span ref={chipDynamicRef} className={styles.agentChip}>
                      dynamic
                    </span>
                    <span ref={chipClonesRef} className={styles.agentChip}>
                      clones
                    </span>
                  </span>
                </motion.div>
              </div>
            </div>

            {/* Column 3 / Row 3: Delivered Research Outcomes */}
            <div className={styles.colOutcomes}>
              <FloatCard
                delay={0.7}
                floatDuration={7.4}
                isActive={isStageSelected && activeStage === "tools"}
                isDimmed={isStageSelected && activeStage !== "tools"}
                className={styles.cardOutcome}
                slotRef={toolsSlotRef}
                onClick={() => toggleStage("tools")}
              >
                <div className={styles.cardHeader}>
                  <span ref={checkToolsRef} className={styles.checkDot}>
                    <Check size={9} strokeWidth={3.4} />
                  </span>
                  <FileCode2 size={14} className={styles.cardIcon} />
                  <strong className={styles.cardTitle}>Security Tools</strong>
                  <span className={styles.cardMeta}>SQVDT</span>
                </div>
                <p className={styles.cardBody}>
                  Vulnerability detection &amp; obfuscation analyzer tools
                </p>
                <div className={styles.monoLine}>99.4% Accuracy</div>
              </FloatCard>

              <FloatCard
                delay={0.8}
                floatDuration={7.9}
                isActive={isStageSelected && activeStage === "publications"}
                isDimmed={isStageSelected && activeStage !== "publications"}
                className={styles.cardOutcome}
                slotRef={pubsSlotRef}
                onClick={() => toggleStage("publications")}
              >
                <div className={styles.cardHeader}>
                  <span ref={checkPubsRef} className={styles.checkDot}>
                    <Check size={9} strokeWidth={3.4} />
                  </span>
                  <BookOpenCheck size={14} className={styles.cardIcon} />
                  <strong className={styles.cardTitle}>Publications</strong>
                  <span className={styles.cardMeta}>Q1</span>
                </div>
                <p className={styles.cardBody}>
                  Applied Soft Computing &amp; IEEE Security papers
                </p>
                <div className={styles.monoLine}>15+ Papers Published</div>
              </FloatCard>

              <FloatCard
                delay={0.9}
                floatDuration={8.4}
                isActive={isStageSelected && activeStage === "alumni"}
                isDimmed={isStageSelected && activeStage !== "alumni"}
                className={`${styles.cardOutcome} ${styles.cardImpact}`}
                slotRef={impactSlotRef}
                onClick={() => toggleStage("alumni")}
              >
                <div className={styles.cardHeader}>
                  <Sparkles size={14} className={styles.cardIcon} />
                  <strong className={styles.cardTitle}>
                    Innovation &amp; Impact
                  </strong>
                  <span className={styles.cardMeta}>IMPACT</span>
                </div>
                <p className={styles.cardBody}>
                  Practical contribution to researchers, industry &amp; society
                </p>
                <div className={styles.chart}>
                  {barHeights.map((h, i) => {
                    const isHot = i === barHeights.length - 1;
                    return (
                      <motion.span
                        key={i}
                        className={styles.barSlot}
                        style={{ height: h }}
                        initial={reduceMotion ? false : { scaleY: 0 }}
                        animate={{ scaleY: 1 }}
                        transition={{
                          duration: 0.48,
                          delay: 1.0 + i * 0.07,
                          ease: EASE,
                        }}
                      >
                        <span
                          ref={isHot ? barHotInnerRef : undefined}
                          className={`${styles.barFill} ${
                            isHot ? styles.barHot : ""
                          }`}
                        />
                      </motion.span>
                    );
                  })}
                </div>
                <div className={styles.chartCaption}>
                  Supervision &amp; Security Platforms
                </div>
              </FloatCard>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Stage Detail Callout Banner */}
      {isStageSelected && activeStageInfo && activeStageInfo.desc && (
        <div className={styles.stageDescriptionBanner}>
          <Sparkles size={15} className={styles.bannerIcon} />
          <span>{activeStageInfo.desc}</span>
        </div>
      )}
    </div>
  );
}
