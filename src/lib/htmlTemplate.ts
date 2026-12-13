export interface SurpriseConfig {
  pageTitle: string;
  question: string;
  yesLabel: string;
  noLabel: string;
  celebrationMessage: string;
}

export const DEFAULT_SURPRISE_CONFIG: SurpriseConfig = {
  pageTitle: 'با من میای بیرون؟',
  question: 'با من میای بیرون؟',
  yesLabel: 'آره',
  noLabel: 'نه',
  celebrationMessage: 'هووررراااا میدونستم 😍',
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildStandaloneIndexHtml(config: SurpriseConfig): string {
  const safeTitle = escapeHtml(config.pageTitle.trim() || DEFAULT_SURPRISE_CONFIG.pageTitle);
  const safeQuestion = escapeHtml(config.question.trim() || DEFAULT_SURPRISE_CONFIG.question);
  const safeYes = escapeHtml(config.yesLabel.trim() || DEFAULT_SURPRISE_CONFIG.yesLabel);
  const safeNo = escapeHtml(config.noLabel.trim() || DEFAULT_SURPRISE_CONFIG.noLabel);
  const safeCelebration = escapeHtml(
    config.celebrationMessage.trim() || DEFAULT_SURPRISE_CONFIG.celebrationMessage,
  );

  return `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>

  <!-- فونت وزیرمتن از گوگل فونتس -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;600;700;800;900&display=swap"
    rel="stylesheet"
  />

  <!-- لود کردن Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>

  <style>
    /* تنظیم فونت اصلی برای کل صفحه */
    body {
      font-family: 'Vazirmatn', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #ffe4ec 0%, #fff1f5 45%, #fce7f3 100%);
      overflow: hidden;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    /* افکت شیشه‌ای (Glassmorphism) برای کارت مرکزی */
    .glass-card {
      background: rgba(255, 255, 255, 0.72);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      border: 1px solid rgba(255, 255, 255, 0.85);
      box-shadow: 0 24px 60px -15px rgba(244, 63, 94, 0.18),
                  0 8px 24px -8px rgba(244, 63, 94, 0.1);
    }

    /* انیمیشن تپش ملایم قلب بالای کارت */
    @keyframes heartbeat {
      0%, 100% {
        transform: scale(1);
      }
      14% {
        transform: scale(1.16);
      }
      28% {
        transform: scale(1);
      }
      42% {
        transform: scale(1.12);
      }
      70% {
        transform: scale(1);
      }
    }

    .animate-heartbeat {
      animation: heartbeat 2.2s ease-in-out infinite;
    }

    /* انیمیشن شناور شدن قلب‌های پس‌زمینه */
    @keyframes floatUp {
      0% {
        transform: translateY(105vh) scale(0.7) rotate(0deg);
        opacity: 0;
      }
      15% {
        opacity: 0.45;
      }
      85% {
        opacity: 0.35;
      }
      100% {
        transform: translateY(-15vh) scale(1.15) rotate(25deg);
        opacity: 0;
      }
    }

    .bg-heart {
      position: fixed;
      bottom: -40px;
      pointer-events: none;
      z-index: 0;
      animation: floatUp linear infinite;
    }

    /* انیمیشن ورود نرم مرحله دوم */
    @keyframes popIn {
      0% {
        opacity: 0;
        transform: scale(0.82) translateY(14px);
      }
      100% {
        opacity: 1;
        transform: scale(1) translateY(0);
      }
    }

    .animate-pop-in {
      animation: popIn 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    /* انتقال نرم برای دکمه فراری */
    .runaway-btn {
      transition: left 0.22s cubic-bezier(0.22, 1, 0.36, 1),
                  top 0.22s cubic-bezier(0.22, 1, 0.36, 1),
                  transform 0.15s ease;
      touch-action: none;
    }
  </style>
</head>
<body class="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 relative">

  <!-- لایه قلب‌های شناور پس‌زمینه -->
  <div id="bg-hearts-container" class="fixed inset-0 overflow-hidden pointer-events-none z-0" aria-hidden="true"></div>

  <!-- بوم کانفتی و قلب‌های جشن برای مرحله دوم -->
  <canvas id="celebration-canvas" class="fixed inset-0 w-full h-full pointer-events-none z-30"></canvas>

  <!-- کارت اصلی شیشه‌ای -->
  <main
    id="main-card"
    class="glass-card relative z-10 w-full max-w-lg rounded-3xl p-8 sm:p-12 text-center transition-all duration-500"
  >
    <!-- مرحله ۱: صفحه سوال -->
    <section id="stage-1" class="flex flex-col items-center">
      <!-- آیکون قلب و درخشش -->
      <div class="mb-6 relative flex items-center justify-center">
        <div class="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-rose-100/80 flex items-center justify-center shadow-inner">
          <svg
            class="w-11 h-11 sm:w-13 sm:h-13 text-rose-500 animate-heartbeat drop-shadow-sm"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </div>
        <!-- درخشش‌های تزئینی کوچک -->
        <span class="absolute -top-1 -right-2 text-amber-400 text-xl select-none animate-pulse">✨</span>
        <span class="absolute bottom-0 -left-2 text-rose-400 text-lg select-none animate-pulse">✨</span>
      </div>

      <!-- تیتر بزرگ و خوانا -->
      <h1 class="text-4xl sm:text-5xl font-black text-rose-950 tracking-tight leading-snug mb-10">
        ${safeQuestion}
      </h1>

      <!-- ردیف دکمه‌ها -->
      <div id="buttons-wrapper" class="flex items-center justify-center gap-4 sm:gap-5 w-full">
        <!-- دکمه آره -->
        <button
          id="yes-btn"
          type="button"
          class="min-w-[124px] sm:min-w-[144px] px-7 py-4 rounded-2xl bg-gradient-to-l from-rose-500 to-pink-500 text-white text-xl sm:text-2xl font-extrabold shadow-lg shadow-rose-400/40 hover:shadow-xl hover:shadow-rose-400/50 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer focus:outline-none focus:ring-4 focus:ring-rose-300"
        >
          ${safeYes}
        </button>

        <!-- جایگاه نگهدارنده دکمه نه (برای جلوگیری از پرش چیدمان هنگام فرار دکمه) -->
        <div id="no-btn-placeholder" class="inline-flex">
          <!-- دکمه نه (غیرقابل کلیک و غیرقابل دسترسی با کیبورد) -->
          <button
            id="no-btn"
            type="button"
            tabindex="-1"
            aria-label="${safeNo}"
            class="runaway-btn min-w-[124px] sm:min-w-[144px] px-7 py-4 rounded-2xl bg-white/80 border-2 border-rose-200 text-rose-700/80 text-xl sm:text-2xl font-bold shadow-sm hover:bg-white cursor-pointer select-none focus:outline-none"
          >
            ${safeNo}
          </button>
        </div>
      </div>
    </section>

    <!-- مرحله ۲: صفحه جشن و خوشحالی -->
    <section id="stage-2" class="hidden flex-col items-center justify-center py-6">
      <div class="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-tr from-rose-100 to-pink-100 flex items-center justify-center mb-6 shadow-inner">
        <span class="text-5xl sm:text-6xl animate-bounce">🎉</span>
      </div>

      <h2 class="text-3xl sm:text-5xl font-black text-rose-600 leading-relaxed">
        ${safeCelebration}
      </h2>
    </section>
  </main>

  <script>
    (function () {
      'use strict';

      const stage1 = document.getElementById('stage-1');
      const stage2 = document.getElementById('stage-2');
      const yesBtn = document.getElementById('yes-btn');
      const noBtn = document.getElementById('no-btn');
      const noBtnPlaceholder = document.getElementById('no-btn-placeholder');
      const bgHeartsContainer = document.getElementById('bg-hearts-container');
      const canvas = document.getElementById('celebration-canvas');
      const ctx = canvas.getContext('2d');

      let isNoBtnDetached = false;
      let isStage2Active = false;
      let lastMoveTime = 0;

      const EDGE_MARGIN = 24;

      function createBackgroundHearts() {
        const heartSymbols = ['♥', '♡', '❤', '💕'];
        const colors = ['#fda4af', '#f9a8d4', '#fb7185', '#f472b6'];
        const count = 16;

        for (let i = 0; i < count; i++) {
          const heart = document.createElement('span');
          heart.className = 'bg-heart';
          heart.textContent = heartSymbols[i % heartSymbols.length];
          heart.style.left = \`\${Math.random() * 100}vw\`;
          heart.style.fontSize = \`\${14 + Math.random() * 20}px\`;
          heart.style.color = colors[i % colors.length];
          heart.style.animationDuration = \`\${10 + Math.random() * 12}s\`;
          heart.style.animationDelay = \`\${Math.random() * 10}s\`;
          bgHeartsContainer.appendChild(heart);
        }
      }

      function getNextRunawayPosition(btnWidth, btnHeight, currentLeft, currentTop) {
        const vw = window.innerWidth;
        const vh = window.innerHeight;

        const minX = EDGE_MARGIN;
        const maxX = Math.max(minX, vw - btnWidth - EDGE_MARGIN);
        const minY = EDGE_MARGIN;
        const maxY = Math.max(minY, vh - btnHeight - EDGE_MARGIN);

        const centerX = vw / 2;
        const centerY = vh / 2;
        const isCurrentlyLeft = currentLeft + btnWidth / 2 < centerX;
        const isCurrentlyTop = currentTop + btnHeight / 2 < centerY;

        const minJumpDistance = Math.min(vw, vh) * 0.35;

        let bestX = minX;
        let bestY = minY;
        let maxFoundDistance = -1;

        for (let attempt = 0; attempt < 25; attempt++) {
          let candidateX;
          let candidateY;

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

          const dx = candidateX - currentLeft;
          const dy = candidateY - currentTop;
          const dist = Math.hypot(dx, dy);

          if (dist >= minJumpDistance) {
            return { x: candidateX, y: candidateY };
          }

          if (dist > maxFoundDistance) {
            maxFoundDistance = dist;
            bestX = candidateX;
            bestY = candidateY;
          }
        }

        return { x: bestX, y: bestY };
      }

      function dodgeNoButton(event) {
        if (isStage2Active) return;

        if (event) {
          event.preventDefault();
          event.stopPropagation();
        }

        const now = Date.now();
        if (now - lastMoveTime < 80) return;
        lastMoveTime = now;

        const rect = noBtn.getBoundingClientRect();

        if (!isNoBtnDetached) {
          isNoBtnDetached = true;

          noBtnPlaceholder.style.width = \`\${rect.width}px\`;
          noBtnPlaceholder.style.height = \`\${rect.height}px\`;

          document.body.appendChild(noBtn);

          noBtn.style.position = 'fixed';
          noBtn.style.width = \`\${rect.width}px\`;
          noBtn.style.height = \`\${rect.height}px\`;
          noBtn.style.left = \`\${rect.left}px\`;
          noBtn.style.top = \`\${rect.top}px\`;
          noBtn.style.margin = '0';
          noBtn.style.zIndex = '50';

          void noBtn.offsetWidth;
        }

        const currentLeft = parseFloat(noBtn.style.left) || rect.left;
        const currentTop = parseFloat(noBtn.style.top) || rect.top;

        const nextPos = getNextRunawayPosition(rect.width, rect.height, currentLeft, currentTop);
        noBtn.style.left = \`\${nextPos.x}px\`;
        noBtn.style.top = \`\${nextPos.y}px\`;
      }

      function keepNoButtonInBounds() {
        if (!isNoBtnDetached || isStage2Active) return;

        const rect = noBtn.getBoundingClientRect();
        const maxX = Math.max(EDGE_MARGIN, window.innerWidth - rect.width - EDGE_MARGIN);
        const maxY = Math.max(EDGE_MARGIN, window.innerHeight - rect.height - EDGE_MARGIN);

        const clampedX = Math.max(EDGE_MARGIN, Math.min(maxX, rect.left));
        const clampedY = Math.max(EDGE_MARGIN, Math.min(maxY, rect.top));

        noBtn.style.left = \`\${clampedX}px\`;
        noBtn.style.top = \`\${clampedY}px\`;
      }

      noBtn.addEventListener('mouseenter', dodgeNoButton);
      noBtn.addEventListener('pointerdown', dodgeNoButton);
      noBtn.addEventListener('touchstart', dodgeNoButton, { passive: false });
      noBtn.addEventListener('click', dodgeNoButton);

      let particles = [];
      let animationFrameId = null;

      function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }

      function spawnCelebrationParticles(burstCount = 130) {
        const colors = ['#f43f5e', '#ec4899', '#fb7185', '#f59e0b', '#a855f7', '#38bdf8', '#34d399'];
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;

        for (let i = 0; i < burstCount; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 4 + Math.random() * 11;
          const isHeart = Math.random() < 0.35;

          particles.push({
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
            isHeart: isHeart
          });
        }
      }

      function drawHeartShape(context, x, y, size, color, rotation, opacity) {
        context.save();
        context.translate(x, y);
        context.rotate(rotation);
        context.globalAlpha = Math.max(0, opacity);
        context.fillStyle = color;
        context.beginPath();
        const topCurveHeight = size * 0.3;
        context.moveTo(0, topCurveHeight);
        context.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
        context.bezierCurveTo(-size / 2, (size + topCurveHeight) / 2, 0, (size + topCurveHeight) / 1.25, 0, size);
        context.bezierCurveTo(0, (size + topCurveHeight) / 1.25, size / 2, (size + topCurveHeight) / 2, size / 2, topCurveHeight);
        context.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
        context.closePath();
        context.fill();
        context.restore();
      }

      function animateCelebration() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.vx *= p.drag;
          p.vy = p.vy * p.drag + p.gravity;
          p.x += p.vx;
          p.y += p.vy;
          p.rotation += p.rotationSpeed;
          p.opacity -= 0.006;

          if (p.opacity <= 0 || p.y > canvas.height + 50) {
            particles.splice(i, 1);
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

        if (particles.length > 0) {
          animationFrameId = requestAnimationFrame(animateCelebration);
        } else {
          animationFrameId = null;
        }
      }

      function goToStage2() {
        if (isStage2Active) return;
        isStage2Active = true;

        stage1.classList.add('hidden');
        noBtn.classList.add('hidden');

        stage2.classList.remove('hidden');
        stage2.classList.add('flex', 'animate-pop-in');

        resizeCanvas();
        spawnCelebrationParticles(140);
        setTimeout(() => spawnCelebrationParticles(80), 400);

        if (!animationFrameId) {
          animateCelebration();
        }
      }

      yesBtn.addEventListener('click', goToStage2);

      window.addEventListener('resize', () => {
        keepNoButtonInBounds();
        resizeCanvas();
      });

      window.onload = function () {
        createBackgroundHearts();
        resizeCanvas();
      };
    })();
  </script>
</body>
</html>
`;
}

export function downloadIndexHtml(config: SurpriseConfig): void {
  const html = buildStandaloneIndexHtml(config);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'index.html';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
