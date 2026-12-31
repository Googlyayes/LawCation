import { useState } from 'react';
import { Check, Copy, ExternalLink, Phone } from 'lucide-react';
import { buildLawyerCaseSummary } from '../lib/caseSummary.ts';
import type { UiStrings } from '../lib/i18n.ts';
import { getExtraLocaleStrings } from '../lib/i18nExtra.ts';
import {
  formatHelplineHref,
  humanizeVerifyMarkers,
  isSafeHttpUrl,
} from '../lib/matcher.ts';
import type {
  FollowUpAnswer,
  ForumEntry,
  LocalizedForumContent,
  MatchedForum,
  ResultsViewMode,
  SupportedLanguageCode,
} from '../lib/types.ts';

interface ResultsStepProps {
  sanitizedStory: string;
  languageCode: SupportedLanguageCode;
  languageLabel: string;
  followUpAnswers: FollowUpAnswer[];
  rankedMatches: Array<{ match: MatchedForum; forum: ForumEntry }>;
  localizedForumsMap: Record<string, LocalizedForumContent>;
  isLocalizingForums: boolean;
  triggerLegalAid: boolean;
  legalAidReason: string | null;
  matchSource: 'gemini' | 'local' | null;
  checkedDocs: Record<string, boolean>;
  onToggleDoc: (key: string) => void;
  viewMode: ResultsViewMode;
  onChangeViewMode: (mode: ResultsViewMode) => void;
  onEditIssue: () => void;
  onStartOver: () => void;
  strings: UiStrings;
}

export function ResultsStep({
  sanitizedStory,
  languageCode,
  languageLabel,
  followUpAnswers,
  rankedMatches,
  localizedForumsMap,
  isLocalizingForums,
  triggerLegalAid,
  legalAidReason,
  matchSource,
  checkedDocs,
  onToggleDoc,
  viewMode,
  onChangeViewMode,
  onEditIssue,
  onStartOver,
  strings,
}: ResultsStepProps) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const extraStrings = getExtraLocaleStrings(languageCode);

  const localizedForumNames: Record<string, string> = {};
  for (const { forum } of rankedMatches) {
    const loc = localizedForumsMap[forum.id];
    if (loc?.forumName) {
      localizedForumNames[forum.id] = loc.forumName;
    }
  }

  const allForumsLocalized =
    languageCode === 'en' ||
    rankedMatches.length === 0 ||
    rankedMatches.every(({ forum }) => Boolean(localizedForumsMap[forum.id]));

  const summaryText = buildLawyerCaseSummary({
    sanitizedStory,
    languageLabel,
    followUpAnswers,
    matchedForums: rankedMatches,
    legalAidReason,
    locale: extraStrings.locale,
    labels: extraStrings.caseSummary,
    localizedForumNames,
  });

  async function handleCopySummary() {
    setCopyError(false);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(summaryText);
      } else {
        throw new Error('Clipboard API unavailable');
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      try {
        const helper = document.createElement('textarea');
        helper.value = summaryText;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(helper);
        if (ok) {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2600);
        } else {
          setCopyError(true);
        }
      } catch {
        setCopyError(true);
      }
    }
  }

  const showLegalAidFirst = viewMode === 'legal_aid';

  const headingText = showLegalAidFirst
    ? triggerLegalAid
      ? strings.resultsTitleLegalAidAuto
      : strings.resultsTitleLegalAidManual
    : strings.resultsTitleForums;

  const legalAidSection = (
    <div className="border-t-2 border-[#0F5132] bg-[#F5F5F5] px-5 py-7 sm:px-8 sm:py-8 dark:border-[#6EE7B7] dark:bg-[#111111]">
      {legalAidReason && triggerLegalAid && (
        <p className="mb-6 max-w-2xl text-sm leading-relaxed text-[#525252] sm:text-base dark:text-[#A3A3A3]">
          {legalAidReason}
        </p>
      )}

      <div className="grid gap-6 sm:grid-cols-3">
        <div className="flex flex-col">
          <h3 className="text-base font-bold text-[#000000] dark:text-[#FFFFFF]">
            {strings.teleLawTitle}
          </h3>
          <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[#525252] dark:text-[#A3A3A3]">
            {strings.teleLawDesc}
          </p>
          <a
            href="tel:14454"
            className="tabular-nums mt-4 inline-flex min-h-[44px] w-fit items-center gap-2 rounded-md border border-[#0F5132] bg-[#0F5132] px-4 text-sm font-semibold text-[#FFFFFF] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5132] dark:border-[#6EE7B7] dark:bg-[#6EE7B7] dark:text-[#000000]"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span>{strings.callPrefix} 14454</span>
          </a>
        </div>

        <div className="flex flex-col border-t border-[#E5E5E5] pt-5 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6 dark:border-[#262626]">
          <h3 className="text-base font-bold text-[#000000] dark:text-[#FFFFFF]">
            {strings.dlsaTitle}
          </h3>
          <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[#525252] dark:text-[#A3A3A3]">
            {strings.dlsaDesc}
          </p>
          <a
            href="tel:15100"
            className="tabular-nums mt-4 inline-flex min-h-[44px] w-fit items-center gap-2 rounded-md border border-[#000000] bg-[#FFFFFF] px-4 text-sm font-semibold text-[#000000] transition-colors hover:bg-[#E5E5E5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] dark:border-[#FFFFFF] dark:bg-[#000000] dark:text-[#FFFFFF] dark:hover:bg-[#262626]"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span>{strings.callPrefix} 15100</span>
          </a>
        </div>

        <div className="flex flex-col border-t border-[#E5E5E5] pt-5 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6 dark:border-[#262626]">
          <h3 className="text-base font-bold text-[#000000] dark:text-[#FFFFFF]">
            {strings.advocateTitle}
          </h3>
          <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[#525252] dark:text-[#A3A3A3]">
            {strings.advocateDesc}
          </p>
          <a
            href="https://nalsa.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-[44px] w-fit items-center gap-1.5 text-sm font-semibold text-[#000000] underline underline-offset-4 transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] dark:text-[#FFFFFF]"
          >
            <span>{strings.nalsaPortal}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Flat Case Summary ledger section (no nested card) */}
      <div className="mt-8 border-t border-[#E5E5E5] pt-6 dark:border-[#262626]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-[#000000] dark:text-[#FFFFFF]">
            {strings.caseSummaryTitle}
          </h3>
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-md border border-[#000000] bg-[#000000] px-4 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#262626] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] dark:border-[#FFFFFF] dark:bg-[#FFFFFF] dark:text-[#000000] dark:hover:bg-[#E5E5E5]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{strings.copiedBtn}</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{strings.copySummaryBtn}</span>
              </>
            )}
          </button>
        </div>

        <pre className="mt-4 whitespace-pre-wrap border-t border-[#E5E5E5] pt-4 font-sans text-sm leading-relaxed text-[#000000] dark:border-[#262626] dark:text-[#E5E5E5]">
          {summaryText}
        </pre>

        {copyError && (
          <p role="alert" className="mt-2 text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
            {strings.copyError}
          </p>
        )}
      </div>
    </div>
  );

  const rankedForumLedger = (
    <div>
      {rankedMatches.length > 1 && (
        <div className="mb-2 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[#E5E5E5] pb-4 text-xs text-[#525252] dark:border-[#262626] dark:text-[#A3A3A3]">
          {rankedMatches.map(({ forum }, idx) => (
            <a
              key={forum.id}
              href={`#forum-${forum.id}`}
              className="inline-flex items-baseline gap-1.5 font-medium hover:text-[#000000] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] dark:hover:text-[#FFFFFF]"
            >
              <span className="tabular-nums font-bold text-[#000000] dark:text-[#FFFFFF]">
                #{idx + 1}
              </span>
              <span className="max-w-[220px] truncate">
                {localizedForumsMap[forum.id]?.forumName || forum.forum_name}
              </span>
            </a>
          ))}
        </div>
      )}

      <div className="divide-y divide-[#E5E5E5] dark:divide-[#262626]">
        {rankedMatches.map(({ match, forum }, idx) => {
          const rank = idx + 1;
          const localized = languageCode !== 'en' ? localizedForumsMap[forum.id] : undefined;
          const displayName = localized?.forumName || forum.forum_name;
          const displayPrerequisite = localized?.prerequisiteStep || forum.prerequisite_step;
          const displayDocs =
            localized?.requiredDocuments?.length
              ? localized.requiredDocuments
              : forum.required_documents;
          const displayLimitation = localized?.limitationRule || forum.limitation_rule;
          const displayWarnings = localized?.warnings || forum.warnings;

          const safeUrl = isSafeHttpUrl(forum.official_url) ? forum.official_url : null;
          const helplineHref = formatHelplineHref(forum.helpline);
          const checkedCount = displayDocs.filter((_, docIdx) => checkedDocs[`${forum.id}_${docIdx}`]).length;

          return (
            <article key={forum.id} id={`forum-${forum.id}`} className="scroll-mt-20 py-8">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium">
                <span className="tabular-nums font-bold text-[#000000] dark:text-[#FFFFFF]">
                  #{rank}
                </span>
                <span className="text-[#737373]">/</span>
                <span
                  className={
                    forum.is_binding
                      ? 'font-semibold text-[#000000] dark:text-[#FFFFFF]'
                      : 'font-semibold text-[#525252] dark:text-[#A3A3A3]'
                  }
                >
                  {forum.is_binding ? strings.bindingOrder : strings.nonBinding}
                </span>
                {forum.helpline && (
                  <>
                    <span className="text-[#737373]">/</span>
                    <span className="tabular-nums text-[#525252] dark:text-[#A3A3A3]">
                      {strings.helplineLabel} {forum.helpline}
                    </span>
                  </>
                )}
              </div>

              <h3 className="mt-2.5 text-xl font-bold leading-snug tracking-[-0.02em] text-[#000000] sm:text-2xl dark:text-[#FFFFFF]">
                {displayName}
              </h3>

              <p className="mt-2.5 max-w-3xl text-base leading-relaxed text-[#525252] dark:text-[#A3A3A3]">
                {match.reason || forum.plain_summary}
              </p>

              <div className="mt-6 grid gap-6 md:grid-cols-2">
                <div>
                  <h4 className="text-xs font-semibold text-[#000000] dark:text-[#FFFFFF]">
                    {strings.doThisFirst}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[#525252] dark:text-[#A3A3A3]">
                    {humanizeVerifyMarkers(displayPrerequisite)}
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-semibold text-[#000000] dark:text-[#FFFFFF]">
                      {strings.docsHeading}
                    </h4>
                    <span className="tabular-nums text-xs text-[#525252] dark:text-[#A3A3A3]">
                      {checkedCount}/{displayDocs.length} {strings.readyCountSuffix}
                    </span>
                  </div>

                  <ul className="mt-2 divide-y divide-[#E5E5E5] dark:divide-[#262626]">
                    {displayDocs.map((doc, docIdx) => {
                      const key = `${forum.id}_${docIdx}`;
                      const isChecked = Boolean(checkedDocs[key]);
                      return (
                        <li key={key}>
                          <label className="flex min-h-[44px] cursor-pointer items-start gap-3 py-2 text-sm leading-relaxed text-[#000000] dark:text-[#FFFFFF]">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => onToggleDoc(key)}
                              className="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded-sm border-[#737373] accent-[#000000] dark:accent-[#FFFFFF]"
                            />
                            <span
                              className={
                                isChecked
                                  ? 'text-[#737373] line-through'
                                  : ''
                              }
                            >
                              {humanizeVerifyMarkers(doc)}
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              <div className="mt-6 border-t border-[#E5E5E5] pt-4 text-sm leading-relaxed dark:border-[#262626]">
                <p className="font-semibold text-[#991B1B] dark:text-[#FCA5A5]">
                  {strings.deadlinesHeading}
                </p>
                <p className="mt-1.5 text-[#525252] dark:text-[#A3A3A3]">
                  {humanizeVerifyMarkers(displayLimitation)}
                </p>
                {displayWarnings && (
                  <p className="mt-1.5 text-xs text-[#525252] dark:text-[#A3A3A3]">
                    {humanizeVerifyMarkers(displayWarnings)}
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {safeUrl && (
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#000000] bg-[#000000] px-5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#262626] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] dark:border-[#FFFFFF] dark:bg-[#FFFFFF] dark:text-[#000000] dark:hover:bg-[#E5E5E5]"
                  >
                    <span>{strings.openPortalBtn}</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}

                {helplineHref && forum.helpline && (
                  <a
                    href={helplineHref}
                    className="tabular-nums inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-5 text-sm font-semibold text-[#000000] transition-colors hover:bg-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] dark:border-[#262626] dark:bg-[#000000] dark:text-[#FFFFFF] dark:hover:bg-[#111111]"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {strings.callPrefix} {forum.helpline}
                    </span>
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );

  return (
    <section className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-[clamp(1.9rem,4vw,2.75rem)] font-bold leading-[1.1] tracking-[-0.03em] text-[#000000] dark:text-[#FFFFFF]">
            {headingText}
          </h1>
          {(matchSource === 'local' || isLocalizingForums || !allForumsLocalized) && (
            <p className="mt-2 text-xs text-[#525252] dark:text-[#A3A3A3]">
              {matchSource === 'local' ? `${strings.offlineNote} ` : ''}
              {isLocalizingForums
                ? extraStrings.translatingNote
                : !allForumsLocalized
                  ? strings.sourceRulesNote
                  : ''}
            </p>
          )}
        </div>

        {!showLegalAidFirst && (
          <button
            type="button"
            onClick={() => onChangeViewMode('legal_aid')}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-md border border-[#0F5132] bg-[#FFFFFF] px-4 text-sm font-semibold text-[#0F5132] transition-colors hover:bg-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5132] dark:border-[#6EE7B7] dark:bg-[#000000] dark:text-[#6EE7B7] dark:hover:bg-[#111111]"
          >
            {strings.needLawyerBtn}
          </button>
        )}
      </div>

      {rankedMatches.length > 0 && (
        <div
          role="tablist"
          aria-label="Results view"
          className="mt-6 flex items-center gap-6 border-b border-[#E5E5E5] dark:border-[#262626]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!showLegalAidFirst}
            onClick={() => onChangeViewMode('forums')}
            className={`relative inline-flex min-h-[44px] items-center whitespace-nowrap text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#000000] dark:focus-visible:outline-[#FFFFFF] ${
              !showLegalAidFirst
                ? 'text-[#000000] dark:text-[#FFFFFF]'
                : 'text-[#525252] hover:text-[#000000] dark:text-[#A3A3A3] dark:hover:text-[#FFFFFF]'
            }`}
          >
            <span>
              {strings.tabForums} ({rankedMatches.length})
            </span>
            {!showLegalAidFirst && (
              <span
                aria-hidden="true"
                className="absolute right-0 -bottom-px left-0 h-[2px] bg-[#000000] dark:bg-[#FFFFFF]"
              />
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={showLegalAidFirst}
            onClick={() => onChangeViewMode('legal_aid')}
            className={`relative inline-flex min-h-[44px] items-center whitespace-nowrap text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0F5132] dark:focus-visible:outline-[#6EE7B7] ${
              showLegalAidFirst
                ? 'text-[#0F5132] dark:text-[#6EE7B7]'
                : 'text-[#525252] hover:text-[#0F5132] dark:text-[#A3A3A3] dark:hover:text-[#6EE7B7]'
            }`}
          >
            <span>{strings.tabLegalAid}</span>
            {showLegalAidFirst && (
              <span
                aria-hidden="true"
                className="absolute right-0 -bottom-px left-0 h-[2px] bg-[#0F5132] dark:bg-[#6EE7B7]"
              />
            )}
          </button>
        </div>
      )}

      <div className="mt-6 space-y-10">
        {showLegalAidFirst ? (
          <>
            {legalAidSection}
            {rankedMatches.length > 0 && (
              <div>
                <h2 className="mb-3 text-lg font-bold text-[#000000] dark:text-[#FFFFFF]">
                  {strings.relatedPortalsTitle}
                </h2>
                {rankedForumLedger}
              </div>
            )}
          </>
        ) : (
          rankedForumLedger
        )}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E5E5] pt-6 dark:border-[#262626]">
        <button
          type="button"
          onClick={onEditIssue}
          className="inline-flex min-h-[44px] items-center text-sm font-medium text-[#525252] underline-offset-4 transition-colors hover:text-[#000000] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] dark:text-[#A3A3A3] dark:hover:text-[#FFFFFF]"
        >
          {strings.editStoryBtn}
        </button>

        <button
          type="button"
          onClick={onStartOver}
          className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#E5E5E5] bg-[#FFFFFF] px-5 text-sm font-medium text-[#000000] transition-colors hover:bg-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] dark:border-[#262626] dark:bg-[#000000] dark:text-[#FFFFFF] dark:hover:bg-[#111111]"
        >
          {strings.checkAnotherBtn}
        </button>
      </div>
    </section>
  );
}
