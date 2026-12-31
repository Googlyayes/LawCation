import { Moon, Sun } from 'lucide-react';
import type { UiStrings } from '../lib/i18n.ts';

interface HeaderProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onReset: () => void;
  onOpenLegalAid: () => void;
  showStartOver: boolean;
  strings: UiStrings;
}

export function Header({
  darkMode,
  onToggleDarkMode,
  onReset,
  onOpenLegalAid,
  showStartOver,
  strings,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-16 w-full border-b border-[#E5E5E5] bg-[#FFFFFF] dark:border-[#262626] dark:bg-[#000000]">
      <div className="mx-auto flex h-full max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={onReset}
            aria-label="LawCation home"
            className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap text-base font-bold tracking-[-0.02em] text-[#000000] transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] dark:text-[#FFFFFF] dark:focus-visible:outline-[#FFFFFF]"
          >
            LawCation
          </button>

          {showStartOver && (
            <button
              type="button"
              onClick={onReset}
              className="hidden min-h-[44px] shrink-0 items-center whitespace-nowrap text-sm font-medium text-[#525252] underline-offset-4 transition-colors hover:text-[#000000] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] sm:inline-flex dark:text-[#A3A3A3] dark:hover:text-[#FFFFFF] dark:focus-visible:outline-[#FFFFFF]"
            >
              {strings.startOver}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? strings.switchToLight : strings.switchToDark}
            title={darkMode ? strings.switchToLight : strings.switchToDark}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[#E5E5E5] bg-[#FFFFFF] text-[#000000] transition-colors hover:bg-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] dark:border-[#262626] dark:bg-[#000000] dark:text-[#FFFFFF] dark:hover:bg-[#111111] dark:focus-visible:outline-[#FFFFFF]"
          >
            {darkMode ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenLegalAid}
            className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-md border border-[#000000] bg-[#000000] px-4 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#262626] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] dark:border-[#FFFFFF] dark:bg-[#FFFFFF] dark:text-[#000000] dark:hover:bg-[#E5E5E5] dark:focus-visible:outline-[#FFFFFF]"
          >
            {strings.legalAidNav}
          </button>
        </div>
      </div>
    </header>
  );
}
