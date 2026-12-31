import { Check } from 'lucide-react';
import type { UiStrings } from '../lib/i18n.ts';
import type { FollowUpAnswer, FollowUpQuestion } from '../lib/types.ts';

interface FollowUpStepProps {
  questions: FollowUpQuestion[];
  answers: Record<string, string>;
  onSelectAnswer: (questionId: string, answer: string) => void;
  onBack: () => void;
  onSkip: () => void;
  onContinue: (collected: FollowUpAnswer[]) => void;
  isRefining: boolean;
  strings: UiStrings;
}

export function FollowUpStep({
  questions,
  answers,
  onSelectAnswer,
  onBack,
  onSkip,
  onContinue,
  isRefining,
  strings,
}: FollowUpStepProps) {
  function handleContinue() {
    const collected: FollowUpAnswer[] = questions
      .filter((q) => Boolean(answers[q.id]))
      .map((q) => ({
        questionId: q.id,
        question: q.question,
        answer: answers[q.id],
      }));
    onContinue(collected);
  }

  return (
    <section className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <div className="max-w-2xl">
        <h1 className="text-[clamp(1.9rem,4vw,2.75rem)] font-bold leading-[1.1] tracking-[-0.03em] text-[#000000] dark:text-[#FFFFFF]">
          {strings.followUpTitle}
        </h1>
      </div>

      <ol className="mt-6 divide-y divide-[#E5E5E5] border-y border-[#E5E5E5] dark:divide-[#262626] dark:border-[#262626]">
        {questions.map((q, index) => {
          const selected = answers[q.id];
          return (
            <li key={q.id} className="py-6">
              <div className="flex items-start gap-4">
                <span className="tabular-nums mt-0.5 text-sm font-semibold text-[#525252] dark:text-[#A3A3A3]">
                  {index + 1}.
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-semibold leading-snug text-[#000000] dark:text-[#FFFFFF]">
                    {q.question}
                  </h2>

                  <div className="mt-3.5 flex flex-wrap gap-2">
                    {q.options.map((option) => {
                      const active = selected === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          aria-pressed={active}
                          onClick={() => onSelectAnswer(q.id, option)}
                          className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-md border px-4 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] dark:focus-visible:outline-[#FFFFFF] ${
                            active
                              ? 'border-[#000000] bg-[#000000] text-[#FFFFFF] dark:border-[#FFFFFF] dark:bg-[#FFFFFF] dark:text-[#000000]'
                              : 'border-[#E5E5E5] bg-[#FFFFFF] text-[#000000] hover:bg-[#F5F5F5] dark:border-[#262626] dark:bg-[#000000] dark:text-[#FFFFFF] dark:hover:bg-[#111111]'
                          }`}
                        >
                          {active && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                          <span>{option}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="mt-8 flex flex-col-reverse items-stretch justify-between gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-5 text-sm font-medium text-[#000000] transition-colors hover:bg-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] dark:border-[#262626] dark:bg-[#000000] dark:text-[#FFFFFF] dark:hover:bg-[#111111] dark:focus-visible:outline-[#FFFFFF]"
        >
          {strings.editIssueBtn}
        </button>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <button
            type="button"
            disabled={isRefining}
            onClick={onSkip}
            className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-5 text-sm font-medium text-[#000000] transition-colors hover:bg-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] disabled:opacity-50 dark:border-[#262626] dark:bg-[#000000] dark:text-[#FFFFFF] dark:hover:bg-[#111111] dark:focus-visible:outline-[#FFFFFF]"
          >
            {strings.skipResultsBtn}
          </button>

          <button
            type="button"
            disabled={isRefining}
            onClick={handleContinue}
            className="inline-flex min-h-[46px] items-center justify-center rounded-md border border-[#000000] bg-[#000000] px-6 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#262626] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] disabled:opacity-50 dark:border-[#FFFFFF] dark:bg-[#FFFFFF] dark:text-[#000000] dark:hover:bg-[#E5E5E5] dark:focus-visible:outline-[#FFFFFF]"
          >
            {isRefining ? strings.updatingBtn : strings.showResultsBtn}
          </button>
        </div>
      </div>
    </section>
  );
}
