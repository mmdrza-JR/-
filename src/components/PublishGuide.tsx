import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, ExternalLink } from 'lucide-react';
import { PUBLISH_STEPS, REPO_NAME_SUGGESTIONS } from '../data/publishSteps';

interface PublishGuideProps {
  completedSteps: number[];
  onToggleStep: (stepId: number) => void;
  onDownloadHtml: () => void;
  onCopyHtml: () => Promise<void>;
  downloaded: boolean;
  copiedHtml: boolean;
}

const LTR_TOKENS = [
  'uploading an existing file',
  'Your site is live at',
  'Build and deployment',
  'Create repository',
  'Commit changes',
  'New repository',
  'GitHub Pages',
  'Upload files',
  'Repository',
  '/ (root)',
  'index.html',
  'Settings',
  'Add file',
  'Public',
  'GitHub',
  'Branch',
  'Pages',
  'None',
  'main',
  'Save',
  '.html',
  'for-you',
  'surprise',
];

function renderFormattedText(text: string): React.ReactNode {
  const escaped = LTR_TOKENS.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'g');
  const parts = text.split(regex);

  return parts.map((part, idx) => {
    if (LTR_TOKENS.includes(part)) {
      return (
        <code
          key={idx}
          dir="ltr"
          className="font-mono-code inline-block rounded-md bg-rose-50 px-1.5 py-0.5 text-[0.86em] font-medium text-rose-900 border border-rose-200/70 mx-0.5"
        >
          {part}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function toPersianDigits(num: number): string {
  const map = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(num).replace(/\d/g, (d) => map[Number(d)]);
}

export function PublishGuide({
  completedSteps,
  onToggleStep,
  onDownloadHtml,
  onCopyHtml,
  downloaded,
  copiedHtml,
}: PublishGuideProps) {
  const [githubUser, setGithubUser] = useState('');
  const [repoName, setRepoName] = useState('for-you');
  const [copiedUrl, setCopiedUrl] = useState(false);

  const sanitizedUser = useMemo(
    () => githubUser.trim().replace(/^@/, '').replace(/[^a-zA-Z0-9-]/g, ''),
    [githubUser],
  );
  const sanitizedRepo = useMemo(
    () => repoName.trim().replace(/[^a-zA-Z0-9._-]/g, '') || 'for-you',
    [repoName],
  );

  const previewSiteUrl = `https://${sanitizedUser || 'username'}.github.io/${sanitizedRepo}/`;
  const completedCount = completedSteps.length;
  const progressPercent = Math.round((completedCount / PUBLISH_STEPS.length) * 100);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(previewSiteUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Fallback ignored if clipboard is restricted
    }
  };

  return (
    <div className="space-y-8">
      {/* Header & progress summary */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#2b1019] tracking-tight text-balance">
            راهنمای انتشار رایگان در GitHub Pages
          </h1>
          <span className="text-sm font-medium text-rose-800/75 tabular-nums whitespace-nowrap">
            {toPersianDigits(completedCount)} از {toPersianDigits(PUBLISH_STEPS.length)} مرحله انجام شده
          </span>
        </div>

        <p className="text-[15px] leading-7 text-[#62404d]">
          این چهار مرحله را به ترتیب انجام دهید تا فایل{' '}
          <code
            dir="ltr"
            className="font-mono-code rounded bg-rose-50 px-1.5 py-0.5 text-xs font-medium text-rose-900 border border-rose-200/70"
          >
            index.html
          </code>{' '}
          روی لینک مستقیم و رایگان شما منتشر شود. تیک هر مرحله به صورت خودکار ذخیره می‌شود.
        </p>

        {/* Clean progress bar */}
        <div className="h-2 w-full overflow-hidden rounded-full bg-rose-100">
          <div
            className="h-full rounded-full bg-rose-600 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* 4 ordered steps */}
      <ol className="divide-y divide-rose-200/70 border-y border-rose-200/70">
        {PUBLISH_STEPS.map((step) => {
          const isDone = completedSteps.includes(step.id);

          return (
            <li key={step.id} className="py-7 first:pt-6 last:pb-6">
              <div className="flex items-start gap-4">
                {/* Step completion checkbox button */}
                <button
                  type="button"
                  onClick={() => onToggleStep(step.id)}
                  aria-pressed={isDone}
                  aria-label={`تکمیل مرحله ${step.numberFa}: ${step.title}`}
                  className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-base font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
                    isDone
                      ? 'border-rose-600 bg-rose-600 text-white'
                      : 'border-rose-200 bg-white text-rose-900 hover:border-rose-400 hover:bg-rose-50'
                  }`}
                >
                  {isDone ? <Check className="h-5 w-5" /> : <span className="tabular-nums">{step.numberFa}</span>}
                </button>

                <div className="min-w-0 flex-1 space-y-3">
                  {/* Title + unboxed quiet metadata */}
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <h2
                        className={`text-lg font-bold tracking-tight ${
                          isDone ? 'text-[#62404d] line-through decoration-rose-300' : 'text-[#2b1019]'
                        }`}
                      >
                        {step.numberFa}. {step.title}
                      </h2>
                      <span className="text-rose-300" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-xs font-medium text-rose-700/85">{step.note}</span>
                    </div>
                  </div>

                  {/* Step description */}
                  <p className="text-[15px] leading-7 text-[#4c2e39]">
                    {renderFormattedText(step.description)}
                  </p>

                  {/* Contextual interactive helper for Step 1 */}
                  {step.id === 1 && (
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={onDownloadHtml}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Download className="h-4 w-4" />
                        <span>{downloaded ? 'فایل index.html دانلود شد' : 'دانلود دقیق index.html'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={onCopyHtml}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-900 hover:bg-rose-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {copiedHtml ? <Check className="h-4 w-4 text-rose-600" /> : <Copy className="h-4 w-4" />}
                        <span>{copiedHtml ? 'کد کپی شد' : 'کپی کد HTML'}</span>
                      </button>
                    </div>
                  )}

                  {/* Contextual interactive helper for Step 2 */}
                  {step.id === 2 && (
                    <div className="space-y-3 pt-1">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="block space-y-1.5">
                          <span className="block text-xs font-medium text-[#62404d]">
                            نام کاربری GitHub شما (اختیاری)
                          </span>
                          <input
                            type="text"
                            dir="ltr"
                            value={githubUser}
                            onChange={(e) => setGithubUser(e.target.value)}
                            placeholder="your-username"
                            className="font-mono-code w-full min-h-[44px] rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-sm text-[#2b1019] placeholder:text-rose-300 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200"
                          />
                        </label>

                        <label className="block space-y-1.5">
                          <span className="block text-xs font-medium text-[#62404d]">
                            نام مخزن (داخل لینک نمایش داده می‌شود)
                          </span>
                          <input
                            type="text"
                            dir="ltr"
                            value={repoName}
                            onChange={(e) => setRepoName(e.target.value)}
                            placeholder="for-you"
                            className="font-mono-code w-full min-h-[44px] rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-sm text-[#2b1019] placeholder:text-rose-300 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200"
                          />
                        </label>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs text-[#62404d] ml-1">پیشنهادها:</span>
                          {REPO_NAME_SUGGESTIONS.map((name) => (
                            <button
                              key={name}
                              type="button"
                              dir="ltr"
                              onClick={() => setRepoName(name)}
                              className={`font-mono-code min-h-[34px] rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                                repoName === name
                                  ? 'bg-rose-600 text-white'
                                  : 'bg-rose-50 text-rose-800 hover:bg-rose-100'
                              }`}
                            >
                              {name}
                            </button>
                          ))}
                        </div>

                        <a
                          href="https://github.com/new"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-rose-700 hover:text-rose-900 underline underline-offset-4 whitespace-nowrap shrink-0"
                        >
                          <span>باز کردن صفحه ساخت مخزن در GitHub</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Contextual interactive helper for Step 4 */}
                  {step.id === 4 && (
                    <div className="pt-1 space-y-2">
                      <span className="block text-xs font-medium text-[#62404d]">
                        پیش‌نمایش لینک نهایی شما پس از فعال‌سازی:
                      </span>
                      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-rose-200 bg-white px-3.5 py-2.5">
                        <code
                          dir="ltr"
                          className="font-mono-code flex-1 truncate text-left text-xs sm:text-sm font-medium text-rose-950"
                        >
                          {previewSiteUrl}
                        </code>
                        <button
                          type="button"
                          onClick={handleCopyUrl}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {copiedUrl ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                          <span>{copiedUrl ? 'کپی شد' : 'کپی لینک'}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Verification line */}
                  <div className="pt-1 flex items-start gap-2 text-xs leading-6 text-[#62404d]">
                    <span className="font-bold text-rose-700 shrink-0">بررسی:</span>
                    <span>{renderFormattedText(step.verification)}</span>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
