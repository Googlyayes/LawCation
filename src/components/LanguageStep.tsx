import { Check } from 'lucide-react';
import type { UiStrings } from '../lib/i18n.ts';
import { SUPPORTED_LANGUAGES } from '../lib/languages.ts';
import type { SupportedLanguageCode } from '../lib/types.ts';

interface LanguageStepProps {
  selectedLanguage: SupportedLanguageCode;
  onSelectLanguage: (code: SupportedLanguageCode) => void;
  onContinue: () => void;
  strings: UiStrings;
}

export function LanguageStep({
  selectedLanguage,
  onSelectLanguage,
  onContinue,
  strings,
}: LanguageStepProps) {
  return (
    <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 py-10 sm:px-6 sm:py-16">
      <div className="max-w-2xl">
        <h1 className="text-[clamp(2rem,4.4vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#000000] dark:text-[#FFFFFF]">
          {strings.heroTitle}
        </h1>
      </div>

      <div className="mt-8 border-t border-[#E5E5E5] pt-7 dark:border-[#262626]">
        <h2 className="mb-4 text-sm font-semibold text-[#000000] dark:text-[#FFFFFF]">
          {strings.chooseLanguageHeading}
        </h2>

        <div
          role="radiogroup"
          aria-label={strings.chooseLanguageHeading}
          className="grid grid-cols-2 gap-2 sm:grid-cols-5"
        >
          {SUPPORTED_LANGUAGES.map((lang) => {
            const active = lang.code === selectedLanguage;
            const isSameLabel = lang.nativeLabel === lang.label;
            return (
              <button
                key={lang.code}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onSelectLanguage(lang.code)}
                className={`relative flex min-h-[56px] flex-col items-start justify-center rounded-md border px-3.5 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] dark:focus-visible:outline-[#FFFFFF] ${
                  active
                    ? 'border-[#000000] bg-[#000000] text-[#FFFFFF] dark:border-[#FFFFFF] dark:bg-[#FFFFFF] dark:text-[#000000]'
                    : 'border-[#E5E5E5] bg-[#FFFFFF] text-[#000000] hover:bg-[#F5F5F5] dark:border-[#262626] dark:bg-[#000000] dark:text-[#FFFFFF] dark:hover:bg-[#111111]'
                }`}
              >
                <span className="w-full truncate pr-4 text-sm font-semibold leading-tight">
                  {lang.nativeLabel}
                </span>
                {!isSameLabel && (
                  <span
                    className={`mt-0.5 w-full truncate text-xs ${
                      active
                        ? 'text-[#D4D4D4] dark:text-[#525252]'
                        : 'text-[#525252] dark:text-[#A3A3A3]'
                    }`}
                  >
                    {lang.label}
                  </span>
                )}
                {active && (
                  <Check
                    aria-hidden="true"
                    className="absolute top-2.5 right-2.5 h-3.5 w-3.5"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-7 flex items-center gap-4">
          <button
            type="button"
            onClick={onContinue}
            className="inline-flex min-h-[46px] items-center justify-center rounded-md border border-[#000000] bg-[#000000] px-7 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#262626] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] dark:border-[#FFFFFF] dark:bg-[#FFFFFF] dark:text-[#000000] dark:hover:bg-[#E5E5E5] dark:focus-visible:outline-[#FFFFFF]"
          >
            {strings.continueBtn}
          </button>
        </div>
      </div>
    </section>
  );
}
