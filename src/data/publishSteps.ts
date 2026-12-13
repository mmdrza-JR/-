export interface PublishStep {
  id: number;
  numberFa: string;
  title: string;
  note: string;
  description: string;
  verification: string;
}

export const PUBLISH_STEPS: PublishStep[] = [
  {
    id: 1,
    numberFa: '۱',
    title: 'ذخیره فایل با نام index.html',
    note: 'ضروری برای باز شدن مستقیم لینک',
    description:
      'فایل صفحه سورپرایز را دانلود کنید تا با نام دقیق index.html ذخیره شود. اگر نام فایل چیز دیگری باشد، لینک اصلی صفحه را به‌صورت خودکار باز نمی‌کند.',
    verification: 'فایل روی سیستم یا گوشی شما با پسوند .html و نام دقیق index.html ذخیره شده است.',
  },
  {
    id: 2,
    numberFa: '۲',
    title: 'ساخت مخزن (Repository) جدید',
    note: 'حتماً Public باشد',
    description:
      'وارد سایت GitHub شوید، روی علامت + در گوشه بالا سمت راست بزنید و New repository را انتخاب کنید. یک اسم مناسب برای مخزن بگذارید (مثلاً for-you یا surprise، چون این اسم داخل لینک نهایی دیده می‌شود)، حالت آن را روی Public بگذارید و روی Create repository کلیک کنید.',
    verification: 'صفحه مخزن خالی جدید باز می‌شود و تگ Public کنار اسم آن دیده می‌شود.',
  },
  {
    id: 3,
    numberFa: '۳',
    title: 'آپلود کردن فایل در مخزن',
    note: 'کمتر از ۱ دقیقه',
    description:
      'در صفحه مخزن جدید روی لینک uploading an existing file کلیک کنید (اگر قبلاً فایلی ساخته‌اید از دکمه Add file و سپس Upload files استفاده کنید). فایل index.html را بکشید و رها کنید، سپس پایین صفحه دکمه سبز Commit changes را بزنید.',
    verification: 'در صفحه اصلی مخزن، فایل index.html در لیست فایل‌ها نمایش داده می‌شود.',
  },
  {
    id: 4,
    numberFa: '۴',
    title: 'فعال‌سازی GitHub Pages و دریافت لینک',
    note: '۱ تا ۲ دقیقه زمان برای انتشار',
    description:
      'در نوار بالای مخزن وارد تب Settings شوید و از منوی سمت چپ گزینه Pages را بزنید. در بخش Build and deployment، گزینه Branch را از None روی main بگذارید (پوشه را روی / (root) نگه دارید) و روی Save کلیک کنید.',
    verification:
      'پس از ۱ تا ۲ دقیقه صفحه را رفرش کنید؛ کادر Your site is live at بالای همان صفحه ظاهر می‌شود و لینک مستقیم شما آماده ارسال است.',
  },
];

export const REPO_NAME_SUGGESTIONS = ['for-you', 'surprise', 'ask-you', 'special-day'] as const;
