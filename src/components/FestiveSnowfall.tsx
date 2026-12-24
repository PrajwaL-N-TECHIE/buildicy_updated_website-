import { useEffect, useRef, useState } from "react";
import {
  getFestiveSnowEnabled,
  prefersReducedMotion,
  subscribeFestiveSnow,
} from "../lib/festive";

type FlakeKind = "bokeh" | "frost" | "crystal" | "starlight";

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  depth: number; // 0.25 (far) -> 1.0 (near)
  speedY: number;
  driftX: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  angle: number;
  spin: number;
  opacity: number;
  kind: FlakeKind;
  tint: "frost" | "violet" | "champagne";
  vx: number;
  vy: number;
}

function createFlake(width: number, height: number, scatterY = true): Snowflake {
  const depthRoll = Math.random();
  const depth = 0.25 + depthRoll * 0.75;

  let kind: FlakeKind = "frost";
  if (depth > 0.8 && Math.random() < 0.42) {
    kind = "crystal";
  } else if (depth < 0.45 && Math.random() < 0.6) {
    kind = "bokeh";
  } else if (Math.random() < 0.14) {
    kind = "starlight";
  }

  const tintRoll = Math.random();
  const tint: Snowflake["tint"] =
    tintRoll < 0.68 ? "frost" : tintRoll < 0.9 ? "violet" : "champagne";

  const baseRadius =
    kind === "crystal"
      ? 3.8 + depth * 3.4
      : kind === "bokeh"
        ? 2.4 + depth * 3.2
        : kind === "starlight"
          ? 2.0 + depth * 2.4
          : 1.4 + depth * 2.1;

  return {
    x: Math.random() * width,
    y: scatterY ? Math.random() * height : -20 - Math.random() * 60,
    radius: baseRadius,
    depth,
    speedY: 16 + depth * 34,
    driftX: (Math.random() - 0.35) * 10,
    swayAmp: 8 + (1 - depth * 0.35) * 18,
    swayFreq: 0.4 + Math.random() * 0.65,
    phase: Math.random() * Math.PI * 2,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.65,
    opacity:
      kind === "bokeh"
        ? 0.22 + depth * 0.24
        : kind === "crystal"
          ? 0.36 + depth * 0.34
          : 0.28 + depth * 0.38,
    kind,
    tint,
    vx: 0,
    vy: 0,
  };
}

function drawCrystalFlake(
  ctx: CanvasRenderingContext2D,
  r: number,
  strokeStyle: string,
  coreStyle: string
) {
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(0.85, r * 0.17);
  ctx.strokeStyle = strokeStyle;

  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const theta = (Math.PI / 3) * i;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);

    // Main crystalline spoke
    ctx.moveTo(0, 0);
    ctx.lineTo(cos * r, sin * r);

    // Delicate chevron branch at 62% of radius
    const branchBase = r * 0.6;
    const branchLen = r * 0.3;
    const bx = cos * branchBase;
    const by = sin * branchBase;

    const leftAngle = theta - Math.PI / 4;
    const rightAngle = theta + Math.PI / 4;
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(leftAngle) * branchLen, by + Math.sin(leftAngle) * branchLen);
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(rightAngle) * branchLen, by + Math.sin(rightAngle) * branchLen);
  }
  ctx.stroke();

  // Luminous frost center
  ctx.fillStyle = coreStyle;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
  ctx.fill();
}

function drawStarlightSparkle(
  ctx: CanvasRenderingContext2D,
  r: number,
  fillStyle: string
) {
  ctx.fillStyle = fillStyle;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const theta = (Math.PI / 2) * i;
    const next = theta + Math.PI / 4;
    const outerX = Math.cos(theta) * r;
    const outerY = Math.sin(theta) * r;
    const innerX = Math.cos(next) * (r * 0.26);
    const innerY = Math.sin(next) * (r * 0.26);
    if (i === 0) ctx.moveTo(outerX, outerY);
    else ctx.lineTo(outerX, outerY);
    ctx.lineTo(innerX, innerY);
  }
  ctx.closePath();
  ctx.fill();
}

export function FestiveSnowfall({ disabled = false }: { disabled?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [enabled, setEnabled] = useState<boolean>(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setEnabled(getFestiveSnowEnabled());
    return subscribeFestiveSnow((next) => setEnabled(next));
  }, []);

  useEffect(() => {
    if (!mounted || disabled || !enabled || prefersReducedMotion()) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent)) {
      return;
    }
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext("2d");
    } catch {
      return;
    }
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const targetCount = (w: number) =>
      w < 640 ? 34 : w < 1024 ? 52 : 74;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const desired = targetCount(width);
      while (flakes.length < desired) {
        flakes.push(createFlake(width, height, true));
      }
      if (flakes.length > desired) {
        flakes.length = desired;
      }
    };

    const flakes: Snowflake[] = Array.from(
      { length: targetCount(width) },
      () => createFlake(width, height, true)
    );
    resize();

    let pointerX = -9999;
    let pointerY = -9999;
    let pointerSpeedX = 0;
    let lastPointerX = -9999;
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (lastPointerX !== -9999) {
        pointerSpeedX = Math.max(-24, Math.min(24, e.clientX - lastPointerX));
      }
      pointerX = e.clientX;
      pointerY = e.clientY;
      lastPointerX = e.clientX;
    };

    const onPointerLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
      lastPointerX = -9999;
      pointerSpeedX = 0;
    };

    const onScroll = () => {
      const nextY = window.scrollY;
      scrollVelocity = Math.max(-45, Math.min(45, nextY - lastScrollY));
      lastScrollY = nextY;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("scroll", onScroll, { passive: true });

    const renderFrame = (now: number) => {
      rafId = requestAnimationFrame(renderFrame);
      if (document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const elapsed = now * 0.001;
      const globalBreeze = Math.sin(elapsed * 0.28) * 10 + pointerSpeedX * 0.6;
      pointerSpeedX *= 0.92;
      scrollVelocity *= 0.88;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const sway =
          Math.sin(elapsed * f.swayFreq + f.phase) * f.swayAmp * dt * 1.4;

        // Aerodynamic wake near pointer
        if (pointerX > -900) {
          const dx = f.x - pointerX;
          const dy = f.y - pointerY;
          const distSq = dx * dx + dy * dy;
          const wakeRadius = 110;
          if (distSq < wakeRadius * wakeRadius && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const force = ((wakeRadius - dist) / wakeRadius) * f.depth * 36;
            f.vx += (dx / dist) * force * dt;
            f.vy += (dy / dist) * force * dt * 0.5;
          }
        }

        f.vx *= 0.95;
        f.vy *= 0.95;

        f.x += (f.driftX + globalBreeze * f.depth) * dt + sway + f.vx;
        f.y += f.speedY * dt - scrollVelocity * f.depth * 0.14 + f.vy;
        f.angle += f.spin * dt;

        // Wrap around horizontally and vertically
        if (f.y > height + 24) {
          Object.assign(f, createFlake(width, height, false));
          f.y = -18;
        } else if (f.y < -48) {
          f.y = height + 16;
        }

        if (f.x > width + 24) f.x = -20;
        else if (f.x < -24) f.x = width + 20;

        const alpha =
          f.kind === "starlight"
            ? f.opacity * (0.65 + 0.35 * Math.sin(elapsed * 2.4 + f.phase))
            : f.opacity;

        // Calibrated colors so particles remain luminous on cream (#faf8f5) AND midnight (#060913)
        let strokeColor: string;
        let fillColor: string;
        let rimColor: string;

        if (f.tint === "violet") {
          strokeColor = `rgba(139, 92, 246, ${(alpha * 0.85).toFixed(3)})`;
          fillColor = `rgba(233, 213, 255, ${(alpha * 0.95).toFixed(3)})`;
          rimColor = `rgba(124, 58, 237, ${(alpha * 0.32).toFixed(3)})`;
        } else if (f.tint === "champagne") {
          strokeColor = `rgba(217, 119, 6, ${(alpha * 0.72).toFixed(3)})`;
          fillColor = `rgba(254, 243, 199, ${(alpha * 0.95).toFixed(3)})`;
          rimColor = `rgba(245, 158, 11, ${(alpha * 0.28).toFixed(3)})`;
        } else {
          strokeColor = `rgba(100, 116, 139, ${(alpha * 0.58).toFixed(3)})`;
          fillColor = `rgba(255, 255, 255, ${(alpha * 0.95).toFixed(3)})`;
          rimColor = `rgba(148, 163, 184, ${(alpha * 0.36).toFixed(3)})`;
        }

        ctx.save();
        ctx.translate(f.x, f.y);

        if (f.kind === "crystal") {
          ctx.rotate(f.angle);
          drawCrystalFlake(ctx, f.radius, strokeColor, fillColor);
        } else if (f.kind === "starlight") {
          ctx.rotate(f.angle * 0.5);
          drawStarlightSparkle(ctx, f.radius * 1.15, strokeColor);
          drawStarlightSparkle(ctx, f.radius * 0.75, fillColor);
        } else if (f.kind === "bokeh") {
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, f.radius * 1.6);
          grad.addColorStop(0, fillColor);
          grad.addColorStop(0.55, rimColor);
          grad.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, f.radius * 1.6, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Crisp frost orb with gentle rim so it stays defined on light & dark surfaces
          ctx.fillStyle = fillColor;
          ctx.beginPath();
          ctx.arc(0, 0, f.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.lineWidth = 0.75;
          ctx.strokeStyle = rimColor;
          ctx.stroke();
        }

        ctx.restore();
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
    };
  }, [mounted, disabled, enabled]);

  if (!mounted || disabled || !enabled) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="festive-snowfall-canvas"
      className="fixed inset-0 z-30 pointer-events-none select-none"
    />
  );
}

const STAR_POSITIONS = [
  { top: "12%", left: "8%", delay: "0s", size: "w-3 h-3", tone: "text-purple-200/70" },
  { top: "22%", left: "24%", delay: "1.4s", size: "w-2 h-2", tone: "text-amber-200/65" },
  { top: "15%", right: "18%", delay: "0.7s", size: "w-3.5 h-3.5", tone: "text-indigo-200/70" },
  { top: "30%", right: "9%", delay: "2.1s", size: "w-2.5 h-2.5", tone: "text-purple-300/65" },
  { top: "55%", left: "12%", delay: "1.8s", size: "w-2 h-2", tone: "text-white/50" },
  { top: "62%", right: "14%", delay: "0.9s", size: "w-2.5 h-2.5", tone: "text-amber-100/60" },
];

/** Subtle winter aurora & crystalline starlight layer for dark midnight sections */
export function FrostStarfield() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="festive-aurora absolute -top-24 inset-x-0 h-72 opacity-60" />
      {STAR_POSITIONS.map((star, idx) => (
        <svg
          key={idx}
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`absolute ${star.size} ${star.tone} frost-twinkle`}
          style={{
            top: star.top,
            left: star.left,
            right: star.right,
            animationDelay: star.delay,
          }}
        >
          <path d="M12 1L14.2 9.8L23 12L14.2 14.2L12 23L9.8 14.2L1 12L9.8 9.8L12 1Z" />
        </svg>
      ))}
    </div>
  );
}

export function SnowflakeGlyph({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2v20" />
      <path d="m17 5-5 4-5-4" />
      <path d="m17 19-5-4-5 4" />
      <path d="M2 12h20" />
      <path d="m5 7 4 5-4 5" />
      <path d="m19 7-4 5 4 5" />
    </svg>
  );
}
