import type { UiStrings } from '../lib/i18n.ts';
import type { FlowStep } from '../lib/types.ts';

interface StepIndicatorProps {
  currentStep: FlowStep;
  onStepSelect: (step: FlowStep) => void;
  canNavigateTo: (step: FlowStep) => boolean;
  strings: UiStrings;
}

const STEP_IDS: FlowStep[] = ['language', 'intake', 'matching', 'followup', 'results'];

export function StepIndicator({
  currentStep,
  onStepSelect,
  canNavigateTo,
  strings,
}: StepIndicatorProps) {
  const activeIndex = STEP_IDS.indexOf(currentStep);
  const progressPercent = ((activeIndex + 1) / STEP_IDS.length) * 100;

  return (
    <nav aria-label="Progress" className="w-full border-b border-[#E5E5E5] bg-[#FFFFFF] dark:border-[#262626] dark:bg-[#000000]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        {/* Compact mobile bar */}
        <div className="py-3 sm:hidden">
          <div className="mb-2 flex items-center justify-between text-xs font-medium text-[#525252] dark:text-[#A3A3A3]">
            <span className="tabular-nums">
              {strings.stepOf} {activeIndex + 1} / {STEP_IDS.length}
            </span>
            <span className="font-semibold text-[#000000] dark:text-[#FFFFFF]">
              {strings.steps[currentStep]}
            </span>
          </div>
          <div className="h-[2px] w-full bg-[#E5E5E5] dark:bg-[#262626]">
            <div
              className="h-full bg-[#000000] transition-colors dark:bg-[#FFFFFF]"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Desktop clean hairline step track */}
        <ol className="hidden items-center gap-6 sm:flex">
          {STEP_IDS.map((stepId, idx) => {
            const isActive = stepId === currentStep;
            const isDone = idx < activeIndex;
            const clickable = canNavigateTo(stepId) && stepId !== 'matching';

            return (
              <li key={stepId} className="relative">
                <button
                  type="button"
                  disabled={!clickable}
                  onClick={() => clickable && onStepSelect(stepId)}
                  className={`inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#000000] dark:focus-visible:outline-[#FFFFFF] ${
                    isActive
                      ? 'font-semibold text-[#000000] dark:text-[#FFFFFF]'
                      : isDone
                        ? 'font-medium text-[#525252] hover:text-[#000000] dark:text-[#A3A3A3] dark:hover:text-[#FFFFFF]'
                        : 'cursor-default font-normal text-[#A3A3A3] dark:text-[#525252]'
                  }`}
                >
                  <span className="tabular-nums">{idx + 1}</span>
                  <span>{strings.steps[stepId]}</span>
                </button>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 -bottom-px left-0 h-[2px] bg-[#000000] dark:bg-[#FFFFFF]"
                  />
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
