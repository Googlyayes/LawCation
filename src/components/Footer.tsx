import { ArrowUpRight } from 'lucide-react';
import type { UiStrings } from '../lib/i18n.ts';

interface FooterProps {
  strings: UiStrings;
}

const LINK_CLASSES =
  'inline-flex items-center gap-0.5 rounded border border-[#D4D4D4] bg-[#F5F5F5] px-2 py-0.5 font-semibold text-[#000000] transition-colors hover:border-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] dark:border-[#404040] dark:bg-[#141414] dark:text-[#FFFFFF] dark:hover:border-[#FFFFFF] dark:hover:bg-[#FFFFFF] dark:hover:text-[#000000] dark:focus-visible:outline-[#FFFFFF]';

export function Footer({ strings }: FooterProps) {
  return (
    <footer className="mt-auto border-t border-[#E5E5E5] bg-[#FFFFFF] px-4 py-5 sm:px-6 dark:border-[#262626] dark:bg-[#000000]">
      <div className="mx-auto flex max-w-4xl flex-col items-start justify-between gap-2 text-xs text-[#525252] sm:flex-row sm:items-center dark:text-[#A3A3A3]">
        <p>{strings.footerNote}</p>
        <p className="flex flex-wrap items-center gap-1.5 leading-relaxed">
          <span>Prototype by</span>
          <a
            href="https://www.linkedin.com/in/shaurya-pratap-singh-bb76343a6/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Shaurya Pratap Singh on LinkedIn"
            className={LINK_CLASSES}
          >
            <span>Shaurya Pratap Singh</span>
            <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
          </a>
          <span>and</span>
          <a
            href="https://www.linkedin.com/in/aditya-mishra-57by276e/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Aditya Mishra on LinkedIn"
            className={LINK_CLASSES}
          >
            <span>Aditya Mishra</span>
            <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
          </a>
        </p>
      </div>
    </footer>
  );
}
