import type { UiStrings } from '../lib/i18n.ts';

interface MatchingStepProps {
  strings: UiStrings;
}

export function MatchingStep({ strings }: MatchingStepProps) {
  return (
    <section
      aria-live="polite"
      className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 py-16 sm:px-6"
    >
      <div className="max-w-lg">
        <div
          aria-hidden="true"
          className="mb-6 h-8 w-8 animate-spin rounded-full border-2 border-[#E5E5E5] border-t-[#000000] dark:border-[#262626] dark:border-t-[#FFFFFF]"
        />
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#000000] sm:text-3xl dark:text-[#FFFFFF]">
          {strings.matchingTitle}
        </h1>
      </div>
    </section>
  );
}
