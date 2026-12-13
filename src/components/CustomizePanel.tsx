import React from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { DEFAULT_SURPRISE_CONFIG, type SurpriseConfig } from '../lib/htmlTemplate';

interface CustomizePanelProps {
  config: SurpriseConfig;
  onChange: (next: SurpriseConfig) => void;
  onDownloadHtml: () => void;
  downloaded: boolean;
}

export function CustomizePanel({
  config,
  onChange,
  onDownloadHtml,
  downloaded,
}: CustomizePanelProps) {
  const isModified =
    config.question !== DEFAULT_SURPRISE_CONFIG.question ||
    config.yesLabel !== DEFAULT_SURPRISE_CONFIG.yesLabel ||
    config.noLabel !== DEFAULT_SURPRISE_CONFIG.noLabel ||
    config.celebrationMessage !== DEFAULT_SURPRISE_CONFIG.celebrationMessage ||
    config.pageTitle !== DEFAULT_SURPRISE_CONFIG.pageTitle;

  const updateField = <K extends keyof SurpriseConfig>(key: K, value: SurpriseConfig[K]) => {
    onChange({
      ...config,
      [key]: value,
      ...(key === 'question' ? { pageTitle: value } : {}),
    });
  };

  return (
    <div className="space-y-7">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#2b1019] tracking-tight">
            شخصی‌سازی متن‌های صفحه
          </h1>
          {isModified && (
            <button
              type="button"
              onClick={() => onChange(DEFAULT_SURPRISE_CONFIG)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>بازگردانی به حالت اصلی</span>
            </button>
          )}
        </div>
        <p className="text-[15px] leading-7 text-[#62404d]">
          هر تغییری که اینجا بدهید هم‌زمان روی پیش‌نمایش و داخل فایل{' '}
          <code
            dir="ltr"
            className="font-mono-code rounded bg-rose-50 px-1.5 py-0.5 text-xs font-medium text-rose-900 border border-rose-200/70"
          >
            index.html
          </code>{' '}
          دانلودی اعمال می‌شود.
        </p>
      </div>

      <div className="space-y-5 border-y border-rose-200/70 py-6">
        <label className="block space-y-2">
          <span className="block text-sm font-semibold text-[#2b1019]">متن اصلی سوال</span>
          <input
            type="text"
            value={config.question}
            onChange={(e) => updateField('question', e.target.value)}
            maxLength={80}
            className="w-full min-h-[48px] rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-base text-[#2b1019] focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-2">
            <span className="block text-sm font-semibold text-[#2b1019]">متن دکمه تایید</span>
            <input
              type="text"
              value={config.yesLabel}
              onChange={(e) => updateField('yesLabel', e.target.value)}
              maxLength={24}
              className="w-full min-h-[48px] rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-base text-[#2b1019] focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200"
            />
          </label>

          <label className="block space-y-2">
            <span className="block text-sm font-semibold text-[#2b1019]">متن دکمه فراری</span>
            <input
              type="text"
              value={config.noLabel}
              onChange={(e) => updateField('noLabel', e.target.value)}
              maxLength={24}
              className="w-full min-h-[48px] rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-base text-[#2b1019] focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200"
            />
          </label>
        </div>

        <label className="block space-y-2">
          <span className="block text-sm font-semibold text-[#2b1019]">پیام جشن پس از کلیک روی «آره»</span>
          <input
            type="text"
            value={config.celebrationMessage}
            onChange={(e) => updateField('celebrationMessage', e.target.value)}
            maxLength={90}
            className="w-full min-h-[48px] rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-base text-[#2b1019] focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs leading-6 text-[#62404d]">
          فایل خروجی کاملاً مستقل است و بدون نیاز به سرور، روی GitHub Pages کار می‌کند.
        </p>

        <button
          type="button"
          onClick={onDownloadHtml}
          className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4" />
          <span>{downloaded ? 'فایل index.html دانلود شد' : 'دانلود نسخه سفارشی index.html'}</span>
        </button>
      </div>
    </div>
  );
}
