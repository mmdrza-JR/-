import { useCallback, useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { CustomizePanel } from './components/CustomizePanel';
import { PublishGuide } from './components/PublishGuide';
import { SurpriseStage } from './components/SurpriseStage';
import {
  buildStandaloneIndexHtml,
  DEFAULT_SURPRISE_CONFIG,
  downloadIndexHtml,
  type SurpriseConfig,
} from './lib/htmlTemplate';

type WorkspaceTab = 'guide' | 'customize';

const STEPS_STORAGE_KEY = 'surprise_publish_steps_v1';
const CONFIG_STORAGE_KEY = 'surprise_config_v1';

function loadCompletedSteps(): number[] {
  try {
    const raw = localStorage.getItem(STEPS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 4);
    }
  } catch {
    // Ignore storage read errors
  }
  return [];
}

function loadConfig(): SurpriseConfig {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_SURPRISE_CONFIG;
    const parsed = JSON.parse(raw) as Partial<SurpriseConfig>;
    return {
      pageTitle: typeof parsed.pageTitle === 'string' ? parsed.pageTitle : DEFAULT_SURPRISE_CONFIG.pageTitle,
      question: typeof parsed.question === 'string' ? parsed.question : DEFAULT_SURPRISE_CONFIG.question,
      yesLabel: typeof parsed.yesLabel === 'string' ? parsed.yesLabel : DEFAULT_SURPRISE_CONFIG.yesLabel,
      noLabel: typeof parsed.noLabel === 'string' ? parsed.noLabel : DEFAULT_SURPRISE_CONFIG.noLabel,
      celebrationMessage:
        typeof parsed.celebrationMessage === 'string'
          ? parsed.celebrationMessage
          : DEFAULT_SURPRISE_CONFIG.celebrationMessage,
    };
  } catch {
    return DEFAULT_SURPRISE_CONFIG;
  }
}

export default function App() {
  const isPureLiveLink =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('live') === '1';

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('guide');
  const [fullScreenPreview, setFullScreenPreview] = useState(isPureLiveLink);
  const [completedSteps, setCompletedSteps] = useState<number[]>(loadCompletedSteps);
  const [config, setConfig] = useState<SurpriseConfig>(loadConfig);
  const [downloaded, setDownloaded] = useState(false);
  const [copiedHtml, setCopiedHtml] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STEPS_STORAGE_KEY, JSON.stringify(completedSteps));
    } catch {
      // Ignore storage write errors
    }
  }, [completedSteps]);

  useEffect(() => {
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage write errors
    }
  }, [config]);

  const handleToggleStep = useCallback((stepId: number) => {
    setCompletedSteps((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId],
    );
  }, []);

  const handleDownloadHtml = useCallback(() => {
    downloadIndexHtml(config);
    setDownloaded(true);
    setCompletedSteps((prev) => (prev.includes(1) ? prev : [...prev, 1]));
    window.setTimeout(() => setDownloaded(false), 3000);
  }, [config]);

  const handleCopyHtml = useCallback(async () => {
    try {
      const html = buildStandaloneIndexHtml(config);
      await navigator.clipboard.writeText(html);
      setCopiedHtml(true);
      window.setTimeout(() => setCopiedHtml(false), 2500);
    } catch {
      // Clipboard fallback not needed
    }
  }, [config]);

  if (fullScreenPreview) {
    return (
      <SurpriseStage
        config={config}
        fullScreen
        hideControls={isPureLiveLink}
        onExitFullScreen={isPureLiveLink ? undefined : () => setFullScreenPreview(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#fff8fa] text-[#2b1019] flex flex-col">
      {/* 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-rose-200/70 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 h-16">
          {/* Zone 1: Brand Title */}
          <a
            href="#top"
            className="text-base sm:text-lg font-extrabold tracking-tight text-rose-950 whitespace-nowrap shrink-0"
          >
            با من میای بیرون؟
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="بخش‌های اصلی"
            className="flex items-center gap-4 sm:gap-6 text-sm font-semibold"
          >
            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className={`min-h-[40px] py-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'guide'
                  ? 'border-rose-600 text-rose-700'
                  : 'border-transparent text-[#62404d] hover:text-rose-950'
              }`}
            >
              راهنمای انتشار
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('customize')}
              className={`min-h-[40px] py-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'customize'
                  ? 'border-rose-600 text-rose-700'
                  : 'border-transparent text-[#62404d] hover:text-rose-950'
              }`}
            >
              شخصی‌سازی
            </button>
            <button
              type="button"
              onClick={() => setFullScreenPreview(true)}
              className="hidden sm:inline-flex min-h-[40px] items-center py-2 border-b-2 border-transparent text-[#62404d] hover:text-rose-950 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              نمایش تمام‌صفحه
            </button>
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleDownloadHtml}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-rose-600 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-rose-700 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="h-4 w-4" />
              <span>دانلود index.html</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main 2-column responsive workspace */}
      <main id="top" className="mx-auto w-full max-w-[1280px] flex-1 px-4 sm:px-6 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Interactive Live Preview Column */}
          <section
            aria-label="پیش‌نمایش زنده صفحه سورپرایز"
            className="lg:col-span-6 lg:sticky lg:top-24 space-y-3"
          >
            <SurpriseStage
              config={config}
              onEnterFullScreen={() => setFullScreenPreview(true)}
            />
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#62404d]">
              <span>پیش‌نمایش زنده و تعاملی — روی دکمه «نه» بروید تا فرار کردنش را ببینید</span>
              <span className="font-mono-code text-rose-700" dir="ltr">
                index.html
              </span>
            </div>
          </section>

          {/* Publishing Guide / Customization Column */}
          <section className="lg:col-span-6 rounded-3xl bg-white border border-rose-200/70 p-6 sm:p-8 shadow-sm">
            {activeTab === 'guide' ? (
              <PublishGuide
                completedSteps={completedSteps}
                onToggleStep={handleToggleStep}
                onDownloadHtml={handleDownloadHtml}
                onCopyHtml={handleCopyHtml}
                downloaded={downloaded}
                copiedHtml={copiedHtml}
              />
            ) : (
              <CustomizePanel
                config={config}
                onChange={setConfig}
                onDownloadHtml={handleDownloadHtml}
                downloaded={downloaded}
              />
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
