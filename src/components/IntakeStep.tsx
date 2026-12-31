import { useEffect, useMemo, useRef, useState } from 'react';
import { Mic, MicOff, ShieldCheck } from 'lucide-react';
import type { UiStrings } from '../lib/i18n.ts';
import { getExtraLocaleStrings } from '../lib/i18nExtra.ts';
import { EXAMPLE_STORIES, getLanguageByCode } from '../lib/languages.ts';
import { formatRedactionSummary, redactSensitiveNumbers } from '../lib/redact.ts';
import type { SupportedLanguageCode } from '../lib/types.ts';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstanceLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

interface IntakeStepProps {
  selectedLanguage: SupportedLanguageCode;
  story: string;
  onChangeStory: (value: string) => void;
  onSelectExampleHint?: (englishHint: string | null) => void;
  onBack: () => void;
  onSubmit: () => void;
  strings: UiStrings;
}

export function IntakeStep({
  selectedLanguage,
  story,
  onChangeStory,
  onSelectExampleHint,
  onBack,
  onSubmit,
  strings,
}: IntakeStepProps) {
  const [isListening, setIsListening] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const [showRedactedPreview, setShowRedactedPreview] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const storyRef = useRef(story);
  storyRef.current = story;

  const langOption = getLanguageByCode(selectedLanguage);
  const extraStrings = getExtraLocaleStrings(selectedLanguage);
  const redaction = useMemo(() => redactSensitiveNumbers(story), [story]);
  const privacyLine = useMemo(
    () =>
      formatRedactionSummary(redaction, {
        defaultLine: strings.privacyDefault,
        removedPrefix: strings.privacyRemovedPrefix,
        phoneOne: strings.privacyPhoneOne,
        phoneMany: strings.privacyPhoneMany,
        aadhaarOne: strings.privacyAadhaarOne,
        aadhaarMany: strings.privacyAadhaarMany,
        accountOne: strings.privacyAccountOne,
        accountMany: strings.privacyAccountMany,
      }),
    [redaction, strings]
  );

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore teardown errors
        }
      }
    };
  }, []);

  function toggleVoiceInput() {
    setSpeechNotice(null);
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setSpeechNotice(strings.voiceUnsupported);
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    try {
      const recognition = new Ctor();
      recognition.lang = langOption.speechLang;
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          if (event.results[i]?.isFinal && event.results[i][0]?.transcript) {
            transcript += `${event.results[i][0].transcript} `;
          }
        }
        const cleaned = transcript.trim();
        if (cleaned) {
          const existing = storyRef.current.trim();
          onChangeStory(existing ? `${existing} ${cleaned}` : cleaned);
          setValidationError(null);
        }
      };

      recognition.onerror = () => {
        setSpeechNotice(strings.voiceError);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
    } catch {
      setSpeechNotice(strings.micPermissionError);
      setIsListening(false);
    }
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (story.trim().length < 5) {
      setValidationError(strings.validationShort);
      return;
    }
    setValidationError(null);
    onSubmit();
  }

  return (
    <section className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <div className="max-w-2xl">
        <h1 className="text-[clamp(1.9rem,4vw,2.75rem)] font-bold leading-[1.1] tracking-[-0.03em] text-[#000000] dark:text-[#FFFFFF]">
          {strings.intakeTitle}
        </h1>
      </div>

      <form onSubmit={handleFormSubmit} className="mt-6 border-t border-[#E5E5E5] pt-6 dark:border-[#262626]">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="issue-story"
            className="text-sm font-semibold text-[#000000] dark:text-[#FFFFFF]"
          >
            {strings.storyLabel}
          </label>
          <div className="flex items-center gap-2">
            {story.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onChangeStory('');
                  onSelectExampleHint?.(null);
                  setValidationError(null);
                }}
                className="min-h-[40px] px-2 text-xs font-medium text-[#525252] underline-offset-4 hover:text-[#000000] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] dark:text-[#A3A3A3] dark:hover:text-[#FFFFFF] dark:focus-visible:outline-[#FFFFFF]"
              >
                {strings.clearBtn}
              </button>
            )}
            <button
              type="button"
              onClick={toggleVoiceInput}
              aria-pressed={isListening}
              aria-label={isListening ? strings.listeningBtn : strings.speakBtn}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md border px-3.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] dark:focus-visible:outline-[#FFFFFF] ${
                isListening
                  ? 'border-[#000000] bg-[#000000] text-[#FFFFFF] dark:border-[#FFFFFF] dark:bg-[#FFFFFF] dark:text-[#000000]'
                  : 'border-[#E5E5E5] bg-[#FFFFFF] text-[#000000] hover:bg-[#F5F5F5] dark:border-[#262626] dark:bg-[#000000] dark:text-[#FFFFFF] dark:hover:bg-[#111111]'
              }`}
            >
              {isListening ? (
                <>
                  <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{strings.listeningBtn}</span>
                </>
              ) : (
                <>
                  <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{strings.speakBtn}</span>
                </>
              )}
            </button>
          </div>
        </div>

        <textarea
          id="issue-story"
          name="issue"
          rows={5}
          maxLength={3000}
          value={story}
          onChange={(e) => {
            onChangeStory(e.target.value);
            onSelectExampleHint?.(null);
            if (validationError) setValidationError(null);
          }}
          placeholder={strings.storyPlaceholder}
          className="w-full resize-y rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-3.5 text-base leading-relaxed text-[#000000] placeholder:text-[#737373] focus:border-[#000000] focus:outline-none dark:border-[#262626] dark:bg-[#000000] dark:text-[#FFFFFF] dark:placeholder:text-[#737373] dark:focus:border-[#FFFFFF]"
        />

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <p className="inline-flex items-center gap-1.5 text-xs text-[#525252] dark:text-[#A3A3A3]">
            <ShieldCheck
              aria-hidden="true"
              className={`h-3.5 w-3.5 shrink-0 ${
                redaction.totalRemoved > 0
                  ? 'text-[#0F5132] dark:text-[#6EE7B7]'
                  : 'text-[#525252] dark:text-[#A3A3A3]'
              }`}
            />
            <span>{privacyLine}</span>
          </p>

          <div className="flex items-center gap-4">
            {redaction.totalRemoved > 0 && (
              <button
                type="button"
                onClick={() => setShowRedactedPreview((prev) => !prev)}
                className="text-xs font-medium text-[#000000] underline underline-offset-4 hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] dark:text-[#FFFFFF] dark:focus-visible:outline-[#FFFFFF]"
              >
                {showRedactedPreview ? strings.hidePreview : strings.previewRedacted}
              </button>
            )}
            {story.length > 2400 && (
              <span className="tabular-nums text-xs text-[#737373]">
                {story.length}/3000
              </span>
            )}
          </div>
        </div>

        {validationError && (
          <p role="alert" className="mt-2 text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
            {validationError}
          </p>
        )}

        {speechNotice && (
          <p role="status" className="mt-2 text-xs text-[#525252] dark:text-[#A3A3A3]">
            {speechNotice}
          </p>
        )}

        {showRedactedPreview && redaction.totalRemoved > 0 && (
          <div className="mt-3 bg-[#F5F5F5] p-3.5 text-xs leading-relaxed text-[#000000] dark:bg-[#111111] dark:text-[#FFFFFF]">
            <span className="font-semibold">{strings.redactedTextLabel} </span>
            {redaction.sanitizedText}
          </div>
        )}

        <div className="mt-7 border-t border-[#E5E5E5] pt-5 dark:border-[#262626]">
          <p className="mb-2.5 text-xs font-medium text-[#525252] dark:text-[#A3A3A3]">
            {strings.examplesHeading}
          </p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_STORIES.map((example) => {
              const localizedText =
                extraStrings.exampleTexts[
                  example.id as keyof typeof extraStrings.exampleTexts
                ] ?? example.text;
              const isSelected = story.trim() === localizedText;
              const chipLabel =
                strings.exampleLabels[example.id as keyof typeof strings.exampleLabels] ??
                example.shortLabel;
              return (
                <button
                  key={example.id}
                  type="button"
                  onClick={() => {
                    onChangeStory(localizedText);
                    onSelectExampleHint?.(example.text);
                    setValidationError(null);
                  }}
                  className={`min-h-[44px] rounded-md border px-3.5 py-2 text-left text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] sm:text-sm dark:focus-visible:outline-[#FFFFFF] ${
                    isSelected
                      ? 'border-[#000000] bg-[#000000] text-[#FFFFFF] dark:border-[#FFFFFF] dark:bg-[#FFFFFF] dark:text-[#000000]'
                      : 'border-[#E5E5E5] bg-[#FFFFFF] text-[#000000] hover:bg-[#F5F5F5] dark:border-[#262626] dark:bg-[#000000] dark:text-[#FFFFFF] dark:hover:bg-[#111111]'
                  }`}
                >
                  {chipLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 flex flex-col-reverse items-stretch justify-between gap-3 border-t border-[#E5E5E5] pt-6 sm:flex-row sm:items-center dark:border-[#262626]">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-5 text-sm font-medium text-[#000000] transition-colors hover:bg-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] dark:border-[#262626] dark:bg-[#000000] dark:text-[#FFFFFF] dark:hover:bg-[#111111] dark:focus-visible:outline-[#FFFFFF]"
          >
            {strings.backBtn}
          </button>

          <button
            type="submit"
            className="inline-flex min-h-[46px] items-center justify-center rounded-md border border-[#000000] bg-[#000000] px-7 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#262626] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] dark:border-[#FFFFFF] dark:bg-[#FFFFFF] dark:text-[#000000] dark:hover:bg-[#E5E5E5] dark:focus-visible:outline-[#FFFFFF]"
          >
            {strings.findForumBtn}
          </button>
        </div>
      </form>
    </section>
  );
}
