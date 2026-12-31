import { useCallback, useEffect, useMemo, useState } from 'react';
import rawForums from './data/forums.json';
import { Footer } from './components/Footer.tsx';
import { FollowUpStep } from './components/FollowUpStep.tsx';
import { Header } from './components/Header.tsx';
import { IntakeStep } from './components/IntakeStep.tsx';
import { LanguageStep } from './components/LanguageStep.tsx';
import { MatchingStep } from './components/MatchingStep.tsx';
import { ResultsStep } from './components/ResultsStep.tsx';
import { StepIndicator } from './components/StepIndicator.tsx';
import { getUiStrings } from './lib/i18n.ts';
import { getExtraLocaleStrings } from './lib/i18nExtra.ts';
import { getLanguageByCode } from './lib/languages.ts';
import { getActiveForums, matchForumsLocal } from './lib/matcher.ts';
import { redactSensitiveNumbers } from './lib/redact.ts';
import type {
  FlowStep,
  FollowUpAnswer,
  ForumEntry,
  LocalizedForumContent,
  MatchResponse,
  ResultsViewMode,
  SupportedLanguageCode,
} from './lib/types.ts';

const THEME_STORAGE_KEY = 'lawcation-theme';
const CHECKLIST_STORAGE_KEY = 'lawcation-checklist';
const LANGUAGE_STORAGE_KEY = 'lawcation-language';

const ACTIVE_FORUMS: ForumEntry[] = getActiveForums(rawForums as ForumEntry[]);
const FORUMS_BY_ID = new Map<string, ForumEntry>(ACTIVE_FORUMS.map((f) => [f.id, f]));

function loadInitialDarkMode(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
  } catch {
    return false;
  }
}

function loadInitialLanguage(): SupportedLanguageCode {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY) as SupportedLanguageCode | null;
    if (saved && ['en', 'hi', 'hi-Latn', 'ta', 'te', 'bn', 'mr', 'gu', 'kn', 'ml'].includes(saved)) {
      return saved;
    }
    return 'en';
  } catch {
    return 'en';
  }
}

function loadInitialChecklist(): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const saved = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!saved) return {};
    const parsed = JSON.parse(saved) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, boolean>;
    }
    return {};
  } catch {
    return {};
  }
}

function getInitialStep(): FlowStep {
  if (typeof window === 'undefined') return 'language';
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1' ? 'intake' : 'language';
}

async function requestGroundedMatch(
  sanitizedStory: string,
  languageLabel: string,
  languageCode: SupportedLanguageCode,
  followUpAnswers: FollowUpAnswer[],
  englishHint: string | null
): Promise<MatchResponse> {
  try {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 25000);
    const response = await fetch('/api/match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        story: sanitizedStory,
        language: languageLabel,
        languageCode,
        englishHint: englishHint ?? '',
        followUpAnswers,
      }),
      signal: controller.signal,
    });
    window.clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Match endpoint returned ${response.status}`);
    }

    const data = (await response.json()) as MatchResponse;
    if (!Array.isArray(data.matches) || !Array.isArray(data.followUpQuestions)) {
      throw new Error('Malformed match payload');
    }

    const verifiedMatches = data.matches.filter((m) => FORUMS_BY_ID.has(m.forumId));
    const fallbackQuestions = getExtraLocaleStrings(languageCode).fallbackQuestions;
    return {
      ...data,
      matches: verifiedMatches,
      followUpQuestions:
        data.source === 'local' && languageCode !== 'en' && fallbackQuestions.length > 0
          ? fallbackQuestions
          : data.followUpQuestions,
    };
  } catch {
    const fallbackInput = englishHint || sanitizedStory;
    const localResult = matchForumsLocal(fallbackInput, ACTIVE_FORUMS, followUpAnswers);
    const fallbackQuestions = getExtraLocaleStrings(languageCode).fallbackQuestions;
    return {
      ...localResult,
      followUpQuestions:
        languageCode !== 'en' && fallbackQuestions.length > 0
          ? fallbackQuestions
          : localResult.followUpQuestions,
    };
  }
}

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(loadInitialDarkMode);
  const [step, setStep] = useState<FlowStep>(getInitialStep);
  const [selectedLanguage, setSelectedLanguage] = useState<SupportedLanguageCode>(loadInitialLanguage);
  const [story, setStory] = useState<string>('');
  const [exampleEnglishHint, setExampleEnglishHint] = useState<string | null>(null);
  const [sanitizedStory, setSanitizedStory] = useState<string>('');
  const [matchResult, setMatchResult] = useState<MatchResponse | null>(null);
  const [answersMap, setAnswersMap] = useState<Record<string, string>>({});
  const [submittedAnswers, setSubmittedAnswers] = useState<FollowUpAnswer[]>([]);
  const [viewMode, setViewMode] = useState<ResultsViewMode>('forums');
  const [isRefining, setIsRefining] = useState<boolean>(false);
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>(loadInitialChecklist);
  const [localizedForumsCache, setLocalizedForumsCache] = useState<
    Record<string, Record<string, LocalizedForumContent>>
  >({});
  const [isLocalizingForums, setIsLocalizingForums] = useState<boolean>(false);

  const strings = useMemo(() => getUiStrings(selectedLanguage), [selectedLanguage]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.lang = selectedLanguage;
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, selectedLanguage);
    } catch {
      // Ignore storage errors
    }
  }, [selectedLanguage]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedDocs));
    } catch {
      // Ignore storage errors
    }
  }, [checkedDocs]);

  // Reset scroll cleanly after layout flush so mobile sticky header never clips top tabs
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      window.scrollTo(0, 0);
    });
    return () => window.cancelAnimationFrame(id);
  }, [step, viewMode]);

  const languageOption = useMemo(
    () => getLanguageByCode(selectedLanguage),
    [selectedLanguage]
  );

  const rankedMatches = useMemo(() => {
    if (!matchResult) return [];
    return matchResult.matches
      .map((match) => {
        const forum = FORUMS_BY_ID.get(match.forumId);
        return forum ? { match, forum } : null;
      })
      .filter((entry): entry is { match: MatchResponse['matches'][number]; forum: ForumEntry } =>
        Boolean(entry)
      );
  }, [matchResult]);

  const handleToggleDoc = useCallback((key: string) => {
    setCheckedDocs((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }, []);

  const currentLocalizedForums = useMemo(
    () => localizedForumsCache[selectedLanguage] ?? {},
    [localizedForumsCache, selectedLanguage]
  );

  // Backfill any missing forum translations when viewing non-English results
  useEffect(() => {
    if (step !== 'results' || selectedLanguage === 'en' || rankedMatches.length === 0) return;
    const missingIds = rankedMatches
      .map(({ forum }) => forum.id)
      .filter((id) => !currentLocalizedForums[id]);
    if (missingIds.length === 0) return;

    let cancelled = false;
    setIsLocalizingForums(true);

    fetch('/api/localize-forums', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: languageOption.label,
        languageCode: selectedLanguage,
        forumIds: missingIds,
      }),
    })
      .then((res) => (res.ok ? res.json() : { localizedForums: [] }))
      .then((data: { localizedForums?: LocalizedForumContent[] }) => {
        if (cancelled) return;
        const incoming = Array.isArray(data.localizedForums) ? data.localizedForums : [];
        if (incoming.length > 0) {
          setLocalizedForumsCache((prev) => {
            const langMap = { ...(prev[selectedLanguage] ?? {}) };
            for (const item of incoming) {
              langMap[item.forumId] = item;
            }
            return { ...prev, [selectedLanguage]: langMap };
          });
        }
      })
      .catch(() => {
        // Keep English source fallback if offline
      })
      .finally(() => {
        if (!cancelled) setIsLocalizingForums(false);
      });

    return () => {
      cancelled = true;
    };
  }, [step, selectedLanguage, languageOption.label, rankedMatches, currentLocalizedForums]);

  const cacheLocalizedForums = useCallback(
    (code: SupportedLanguageCode, items?: LocalizedForumContent[]) => {
      if (code === 'en' || !items || items.length === 0) return;
      setLocalizedForumsCache((prev) => {
        const langMap = { ...(prev[code] ?? {}) };
        for (const item of items) {
          langMap[item.forumId] = item;
        }
        return { ...prev, [code]: langMap };
      });
    },
    []
  );

  const handleReset = useCallback(() => {
    setStep('language');
    setStory('');
    setExampleEnglishHint(null);
    setSanitizedStory('');
    setMatchResult(null);
    setAnswersMap({});
    setSubmittedAnswers([]);
    setViewMode('forums');
    setIsRefining(false);
  }, []);

  const handleOpenLegalAid = useCallback(() => {
    const redacted = story.trim() ? redactSensitiveNumbers(story).sanitizedText : sanitizedStory;
    if (redacted) {
      setSanitizedStory(redacted);
    }
    setViewMode('legal_aid');
    setStep('results');
  }, [story, sanitizedStory]);

  const handleStartMatching = useCallback(async () => {
    const redacted = redactSensitiveNumbers(story).sanitizedText;
    setSanitizedStory(redacted);
    setAnswersMap({});
    setSubmittedAnswers([]);
    setStep('matching');

    const startTime = Date.now();
    const result = await requestGroundedMatch(
      redacted,
      languageOption.label,
      selectedLanguage,
      [],
      exampleEnglishHint
    );
    const elapsed = Date.now() - startTime;
    if (elapsed < 450) {
      await new Promise((resolve) => window.setTimeout(resolve, 450 - elapsed));
    }

    cacheLocalizedForums(selectedLanguage, result.localizedForums);
    setMatchResult(result);
    setViewMode(result.triggerLegalAid ? 'legal_aid' : 'forums');
    setStep('followup');
  }, [story, languageOption.label, selectedLanguage, exampleEnglishHint, cacheLocalizedForums]);

  const handleRefineAndShowResults = useCallback(
    async (collected: FollowUpAnswer[]) => {
      setIsRefining(true);
      setSubmittedAnswers(collected);

      const result = await requestGroundedMatch(
        sanitizedStory || redactSensitiveNumbers(story).sanitizedText,
        languageOption.label,
        selectedLanguage,
        collected,
        exampleEnglishHint
      );

      cacheLocalizedForums(selectedLanguage, result.localizedForums);
      setMatchResult(result);
      setViewMode(result.triggerLegalAid ? 'legal_aid' : 'forums');
      setIsRefining(false);
      setStep('results');
    },
    [sanitizedStory, story, languageOption.label, selectedLanguage, exampleEnglishHint, cacheLocalizedForums]
  );

  const handleSkipFollowUps = useCallback(() => {
    setSubmittedAnswers([]);
    if (matchResult) {
      setViewMode(matchResult.triggerLegalAid ? 'legal_aid' : 'forums');
    }
    setStep('results');
  }, [matchResult]);

  const canNavigateToStep = useCallback(
    (target: FlowStep): boolean => {
      if (target === 'language' || target === 'intake') return true;
      if (target === 'followup' || target === 'results') return Boolean(matchResult);
      return false;
    },
    [matchResult]
  );

  return (
    <div className="flex min-h-dvh flex-col bg-[#FFFFFF] text-[#000000] dark:bg-[#000000] dark:text-[#FFFFFF]">
      <Header
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        onReset={handleReset}
        onOpenLegalAid={handleOpenLegalAid}
        showStartOver={step !== 'language'}
        strings={strings}
      />

      {step !== 'language' && (
        <StepIndicator
          currentStep={step}
          onStepSelect={(target) => setStep(target)}
          canNavigateTo={canNavigateToStep}
          strings={strings}
        />
      )}

      <main className="flex flex-1 flex-col">
        {step === 'language' && (
          <LanguageStep
            selectedLanguage={selectedLanguage}
            onSelectLanguage={setSelectedLanguage}
            onContinue={() => setStep('intake')}
            strings={strings}
          />
        )}

        {step === 'intake' && (
          <IntakeStep
            selectedLanguage={selectedLanguage}
            story={story}
            onChangeStory={setStory}
            onSelectExampleHint={setExampleEnglishHint}
            onBack={() => setStep('language')}
            onSubmit={handleStartMatching}
            strings={strings}
          />
        )}

        {step === 'matching' && <MatchingStep strings={strings} />}

        {step === 'followup' && matchResult && (
          <FollowUpStep
            questions={matchResult.followUpQuestions}
            answers={answersMap}
            onSelectAnswer={(questionId, answer) =>
              setAnswersMap((prev) => ({
                ...prev,
                [questionId]: prev[questionId] === answer ? '' : answer,
              }))
            }
            onBack={() => setStep('intake')}
            onSkip={handleSkipFollowUps}
            onContinue={handleRefineAndShowResults}
            isRefining={isRefining}
            strings={strings}
          />
        )}

        {step === 'results' && (
          <ResultsStep
            sanitizedStory={sanitizedStory}
            languageCode={selectedLanguage}
            languageLabel={languageOption.nativeLabel}
            followUpAnswers={submittedAnswers}
            rankedMatches={rankedMatches}
            localizedForumsMap={currentLocalizedForums}
            isLocalizingForums={isLocalizingForums}
            triggerLegalAid={Boolean(matchResult?.triggerLegalAid)}
            legalAidReason={matchResult?.legalAidReason ?? null}
            matchSource={matchResult?.source ?? null}
            checkedDocs={checkedDocs}
            onToggleDoc={handleToggleDoc}
            viewMode={viewMode}
            onChangeViewMode={setViewMode}
            onEditIssue={() => setStep('intake')}
            onStartOver={handleReset}
            strings={strings}
          />
        )}
      </main>

      <Footer strings={strings} />
    </div>
  );
}
