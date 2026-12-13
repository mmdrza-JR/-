import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, RotateCcw, X } from 'lucide-react';
import type { SurpriseConfig } from '../lib/htmlTemplate';

interface SurpriseStageProps {
  config: SurpriseConfig;
  fullScreen?: boolean;
  hideControls?: boolean;
  onEnterFullScreen?: () => void;
  onExitFullScreen?: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  gravity: number;
  drag: number;
  opacity: number;
  isHeart: boolean;
}

interface FloatingHeart {
  id: number;
  symbol: string;
  leftPercent: number;
  sizePx: number;
  color: string;
  durationSec: number;
  delaySec: number;
}

const EDGE_MARGIN = 22;

function drawHeartShape(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  rotation: number,
  opacity: number,
) {
  context.save();
  context.translate(x, y);
  context.rotate(rotation);
  context.globalAlpha = Math.max(0, opacity);
  context.fillStyle = color;
  context.beginPath();
  const topCurveHeight = size * 0.3;
  context.moveTo(0, topCurveHeight);
  context.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
  context.bezierCurveTo(
    -size / 2,
    (size + topCurveHeight) / 2,
    0,
    (size + topCurveHeight) / 1.25,
    0,
    size,
  );
  context.bezierCurveTo(
    0,
    (size + topCurveHeight) / 1.25,
    size / 2,
    (size + topCurveHeight) / 2,
    size / 2,
    topCurveHeight,
  );
  context.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
  context.closePath();
  context.fill();
  context.restore();
}

export function SurpriseStage({
  config,
  fullScreen = false,
  hideControls = false,
  onEnterFullScreen,
  onExitFullScreen,
}: SurpriseStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const noBtnRef = useRef<HTMLButtonElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animFrameRef = useRef<number | null>(null);
  const lastMoveRef = useRef<number>(0);

  const [isStage2, setIsStage2] = useState(false);
  const [noDetached, setNoDetached] = useState(false);
  const [noPos, setNoPos] = useState<{ left: number; top: number; width: number; height: number } | null>(
    null,
  );

  const bgHearts = useMemo<FloatingHeart[]>(() => {
    const symbols = ['♥', '♡', '❤', '💕'];
    const colors = ['#fda4af', '#f9a8d4', '#fb7185', '#f472b6'];
    return Array.from({ length: 16 }, (_, i) => ({
      id: i,
      symbol: symbols[i % symbols.length],
      leftPercent: ((i * 6.3 + (i % 3) * 2.1) % 96) + 2,
      sizePx: 14 + ((i * 7) % 18),
      color: colors[i % colors.length],
      durationSec: 10 + ((i * 3.7) % 11),
      delaySec: (i * 1.4) % 9,
    }));
  }, []);

  const syncCanvasSize = useCallback(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const rect = stage.getBoundingClientRect();
    canvas.width = Math.max(1, Math.floor(rect.width));
    canvas.height = Math.max(1, Math.floor(rect.height));
  }, []);

  const stopAnimation = useCallback(() => {
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    particlesRef.current = [];
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, []);

  const animateCelebration = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const list = particlesRef.current;

    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotationSpeed;
      p.opacity -= 0.006;

      if (p.opacity <= 0 || p.y > canvas.height + 50) {
        list.splice(i, 1);
        continue;
      }

      if (p.isHeart) {
        drawHeartShape(ctx, p.x, p.y, p.size, p.color, p.rotation, p.opacity);
      } else {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      }
    }

    if (list.length > 0) {
      animFrameRef.current = requestAnimationFrame(animateCelebration);
    } else {
      animFrameRef.current = null;
    }
  }, []);

  const spawnCelebration = useCallback(
    (burstCount = 130) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const colors = ['#f43f5e', '#ec4899', '#fb7185', '#f59e0b', '#a855f7', '#38bdf8', '#34d399'];
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      for (let i = 0; i < burstCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 4 + Math.random() * 11;
        const isHeart = Math.random() < 0.35;

        particlesRef.current.push({
          x: cx + (Math.random() - 0.5) * 80,
          y: cy + (Math.random() - 0.5) * 60,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (3 + Math.random() * 5),
          size: isHeart ? 12 + Math.random() * 12 : 6 + Math.random() * 7,
          color: colors[Math.floor(Math.random() * colors.length)],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.2,
          gravity: isHeart ? 0.14 : 0.22,
          drag: 0.985,
          opacity: 1,
          isHeart,
        });
      }

      if (animFrameRef.current === null) {
        animFrameRef.current = requestAnimationFrame(animateCelebration);
      }
    },
    [animateCelebration],
  );

  const handleReset = useCallback(() => {
    stopAnimation();
    setIsStage2(false);
    setNoDetached(false);
    setNoPos(null);
  }, [stopAnimation]);

  const computeNextPos = useCallback(
    (btnWidth: number, btnHeight: number, currentLeft: number, currentTop: number) => {
      const stage = stageRef.current;
      if (!stage) return { left: currentLeft, top: currentTop };
      const sw = stage.clientWidth;
      const sh = stage.clientHeight;

      const topSafeMargin = !hideControls ? 58 : EDGE_MARGIN;
      const minX = EDGE_MARGIN;
      const maxX = Math.max(minX, sw - btnWidth - EDGE_MARGIN);
      const minY = topSafeMargin;
      const maxY = Math.max(minY, sh - btnHeight - EDGE_MARGIN);

      const centerX = sw / 2;
      const centerY = sh / 2;
      const isCurrentlyLeft = currentLeft + btnWidth / 2 < centerX;
      const isCurrentlyTop = currentTop + btnHeight / 2 < centerY;
      const minJumpDistance = Math.min(sw, sh) * 0.32;

      let bestX = minX;
      let bestY = minY;
      let maxFoundDist = -1;

      for (let attempt = 0; attempt < 25; attempt++) {
        let candidateX: number;
        let candidateY: number;

        if (attempt < 15) {
          const targetMinX = isCurrentlyLeft ? Math.min(centerX, maxX) : minX;
          const targetMaxX = isCurrentlyLeft ? maxX : Math.max(minX, centerX - btnWidth);
          const targetMinY = isCurrentlyTop ? Math.min(centerY, maxY) : minY;
          const targetMaxY = isCurrentlyTop ? maxY : Math.max(minY, centerY - btnHeight);

          candidateX = targetMinX + Math.random() * Math.max(0, targetMaxX - targetMinX);
          candidateY = targetMinY + Math.random() * Math.max(0, targetMaxY - targetMinY);
        } else {
          candidateX = minX + Math.random() * (maxX - minX);
          candidateY = minY + Math.random() * (maxY - minY);
        }

        candidateX = Math.max(minX, Math.min(maxX, candidateX));
        candidateY = Math.max(minY, Math.min(maxY, candidateY));

        const dist = Math.hypot(candidateX - currentLeft, candidateY - currentTop);
        if (dist >= minJumpDistance) {
          return { left: candidateX, top: candidateY };
        }
        if (dist > maxFoundDist) {
          maxFoundDist = dist;
          bestX = candidateX;
          bestY = candidateY;
        }
      }

      return { left: bestX, top: bestY };
    },
    [hideControls],
  );

  const dodgeNoButton = useCallback(
    (event?: React.SyntheticEvent) => {
      if (isStage2) return;
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }

      const now = Date.now();
      if (now - lastMoveRef.current < 80) return;
      lastMoveRef.current = now;

      const stage = stageRef.current;
      const btn = noBtnRef.current;
      if (!stage || !btn) return;

      const stageRect = stage.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      const currentLeft = noDetached && noPos ? noPos.left : btnRect.left - stageRect.left;
      const currentTop = noDetached && noPos ? noPos.top : btnRect.top - stageRect.top;

      const next = computeNextPos(btnRect.width, btnRect.height, currentLeft, currentTop);

      if (!noDetached) {
        setNoDetached(true);
        setNoPos({
          left: currentLeft,
          top: currentTop,
          width: btnRect.width,
          height: btnRect.height,
        });
        requestAnimationFrame(() => {
          setNoPos({
            left: next.left,
            top: next.top,
            width: btnRect.width,
            height: btnRect.height,
          });
        });
      } else {
        setNoPos({
          left: next.left,
          top: next.top,
          width: btnRect.width,
          height: btnRect.height,
        });
      }
    },
    [computeNextPos, isStage2, noDetached, noPos],
  );

  const handleYesClick = useCallback(() => {
    if (isStage2) return;
    setIsStage2(true);
    syncCanvasSize();
    spawnCelebration(140);
    window.setTimeout(() => spawnCelebration(80), 400);
  }, [isStage2, spawnCelebration, syncCanvasSize]);

  useEffect(() => {
    syncCanvasSize();
    const stage = stageRef.current;
    if (!stage) return;

    const observer = new ResizeObserver(() => {
      syncCanvasSize();
      setNoPos((prev) => {
        if (!prev) return prev;
        const maxX = Math.max(EDGE_MARGIN, stage.clientWidth - prev.width - EDGE_MARGIN);
        const maxY = Math.max(EDGE_MARGIN, stage.clientHeight - prev.height - EDGE_MARGIN);
        return {
          ...prev,
          left: Math.max(EDGE_MARGIN, Math.min(maxX, prev.left)),
          top: Math.max(EDGE_MARGIN, Math.min(maxY, prev.top)),
        };
      });
    });
    observer.observe(stage);

    return () => {
      observer.disconnect();
      stopAnimation();
    };
  }, [stopAnimation, syncCanvasSize]);

  useEffect(() => {
    if (!fullScreen || !onExitFullScreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onExitFullScreen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fullScreen, onExitFullScreen]);

  return (
    <div
      ref={stageRef}
      className={
        fullScreen
          ? 'surprise-gradient fixed inset-0 z-50 flex items-center justify-center overflow-hidden p-4 sm:p-6 select-none'
          : 'surprise-gradient relative flex min-h-[500px] sm:min-h-[560px] w-full items-center justify-center overflow-hidden rounded-3xl border border-rose-200/70 p-5 sm:p-8 select-none'
      }
    >
      {/* Floating background hearts */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-0" aria-hidden="true">
        {bgHearts.map((heart) => (
          <span
            key={heart.id}
            className="animate-float-heart absolute -bottom-10 pointer-events-none"
            style={{
              left: `${heart.leftPercent}%`,
              fontSize: `${heart.sizePx}px`,
              color: heart.color,
              animationDuration: `${heart.durationSec}s`,
              animationDelay: `${heart.delaySec}s`,
            }}
          >
            {heart.symbol}
          </span>
        ))}
      </div>

      {/* Celebration canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full z-30"
      />

      {/* Discreet stage controls */}
      {!hideControls && (
        <div className="absolute top-4 left-4 right-4 z-40 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {(isStage2 || noDetached) && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white/85 px-3.5 py-2 text-xs font-semibold text-rose-900 shadow-sm border border-rose-200/70 backdrop-blur-md hover:bg-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>شروع مجدد</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {fullScreen && onExitFullScreen ? (
              <button
                type="button"
                onClick={onExitFullScreen}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white/85 px-3.5 py-2 text-xs font-semibold text-rose-900 shadow-sm border border-rose-200/70 backdrop-blur-md hover:bg-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <X className="h-4 w-4" />
                <span>بازگشت به راهنما</span>
              </button>
            ) : (
              onEnterFullScreen && (
                <button
                  type="button"
                  onClick={onEnterFullScreen}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white/85 px-3.5 py-2 text-xs font-semibold text-rose-900 shadow-sm border border-rose-200/70 backdrop-blur-md hover:bg-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>پیش‌نمایش تمام‌صفحه</span>
                </button>
              )
            )}
          </div>
        </div>
      )}

      {/* Main glass card */}
      <div className="glass-surprise-card relative z-10 w-full max-w-lg rounded-3xl p-7 sm:p-11 text-center">
        {!isStage2 ? (
          <section className="flex flex-col items-center">
            <div className="mb-6 relative flex items-center justify-center">
              <div className="flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full bg-rose-100/80 shadow-inner">
                <svg
                  className="h-11 w-11 sm:h-12 sm:w-12 text-rose-500 animate-heartbeat drop-shadow-sm"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
              </div>
              <span className="absolute -top-1 -right-2 text-amber-400 text-xl select-none" aria-hidden="true">
                ✨
              </span>
              <span className="absolute bottom-0 -left-2 text-rose-400 text-lg select-none" aria-hidden="true">
                ✨
              </span>
            </div>

            <h2 className="mb-9 text-3xl sm:text-5xl font-black text-rose-950 tracking-tight leading-snug text-balance">
              {config.question || 'با من میای بیرون؟'}
            </h2>

            <div className="flex w-full items-center justify-center gap-4 sm:gap-5">
              <button
                type="button"
                onClick={handleYesClick}
                className="min-h-[56px] min-w-[120px] sm:min-w-[144px] rounded-2xl bg-gradient-to-l from-rose-500 to-pink-500 px-7 py-3.5 text-xl sm:text-2xl font-extrabold text-white shadow-lg shadow-rose-400/40 hover:scale-105 hover:shadow-xl hover:shadow-rose-400/50 active:scale-95 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-300 whitespace-nowrap shrink-0"
              >
                {config.yesLabel || 'آره'}
              </button>

              {/* Placeholder keeps layout stable once No button detaches */}
              <div
                className="inline-flex shrink-0"
                style={
                  noDetached && noPos
                    ? { width: `${noPos.width}px`, height: `${noPos.height}px` }
                    : undefined
                }
              >
                {!noDetached && (
                  <button
                    ref={noBtnRef}
                    type="button"
                    tabIndex={-1}
                    aria-label={config.noLabel || 'نه'}
                    onMouseEnter={dodgeNoButton}
                    onPointerDown={dodgeNoButton}
                    onTouchStart={dodgeNoButton}
                    onClick={dodgeNoButton}
                    className="runaway-transition min-h-[56px] min-w-[120px] sm:min-w-[144px] rounded-2xl border-2 border-rose-200 bg-white/85 px-7 py-3.5 text-xl sm:text-2xl font-bold text-rose-700/85 shadow-sm hover:bg-white cursor-pointer select-none focus:outline-none whitespace-nowrap shrink-0"
                  >
                    {config.noLabel || 'نه'}
                  </button>
                )}
              </div>
            </div>
          </section>
        ) : (
          <section className="animate-pop-in flex flex-col items-center justify-center py-5">
            <div className="mb-6 flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-full bg-gradient-to-tr from-rose-100 to-pink-100 shadow-inner">
              <span className="text-5xl sm:text-6xl" role="img" aria-label="جشن">
                🎉
              </span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-black text-rose-600 leading-relaxed text-balance">
              {config.celebrationMessage || 'هووررراااا میدونستم 😍'}
            </h2>
          </section>
        )}
      </div>

      {/* Detached runaway button floating within the stage bounds */}
      {!isStage2 && noDetached && noPos && (
        <button
          ref={noBtnRef}
          type="button"
          tabIndex={-1}
          aria-label={config.noLabel || 'نه'}
          onMouseEnter={dodgeNoButton}
          onPointerDown={dodgeNoButton}
          onTouchStart={dodgeNoButton}
          onClick={dodgeNoButton}
          style={{
            position: 'absolute',
            left: `${noPos.left}px`,
            top: `${noPos.top}px`,
            width: `${noPos.width}px`,
            height: `${noPos.height}px`,
          }}
          className="runaway-transition z-40 rounded-2xl border-2 border-rose-200 bg-white/90 text-xl sm:text-2xl font-bold text-rose-700/85 shadow-md hover:bg-white cursor-pointer select-none focus:outline-none whitespace-nowrap"
        >
          {config.noLabel || 'نه'}
        </button>
      )}
    </div>
  );
}
