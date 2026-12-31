import type { UiStrings } from '../lib/i18n.ts';

interface FooterProps {
  strings: UiStrings;
}

export function Footer({ strings }: FooterProps) {
  return (
    <footer className="mt-auto border-t border-[#E5E5E5] bg-[#FFFFFF] px-4 py-5 sm:px-6 dark:border-[#262626] dark:bg-[#000000]">
      <div className="mx-auto flex max-w-4xl flex-col items-start justify-between gap-1 text-xs text-[#525252] sm:flex-row sm:items-center dark:text-[#A3A3A3]">
        <p>{strings.footerNote}</p>
        <p className="font-medium text-[#000000] dark:text-[#FFFFFF]">
          Prototype by Shaurya Pratap Singh and Aditya Mishra
        </p>
      </div>
    </footer>
  );
}
