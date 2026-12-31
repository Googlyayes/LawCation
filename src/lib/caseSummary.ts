import type { FollowUpAnswer, ForumEntry, MatchedForum } from './types.ts';

export interface CaseSummaryLabels {
  title: string;
  datePrepared: string;
  language: string;
  sectionStory: string;
  notProvided: string;
  sectionFacts: string;
  sectionLegalAid: string;
  sectionForums: string;
  bindingOrder: string;
  nonBinding: string;
  helpline: string;
  note: string;
}

export const DEFAULT_CASE_SUMMARY_LABELS: CaseSummaryLabels = {
  title: 'LAWCATION — PLAIN-ENGLISH CASE SUMMARY',
  datePrepared: 'Date prepared',
  language: 'Preferred intake language',
  sectionStory: 'What happened (sensitive numbers removed)',
  notProvided: 'Not provided yet.',
  sectionFacts: 'Key facts shared',
  sectionLegalAid: 'Why human legal aid is recommended',
  sectionForums: 'Forums identified for initial reference',
  bindingOrder: 'Binding order',
  nonBinding: 'Non-binding facilitation',
  helpline: 'Helpline',
  note: 'Note: Prepared with LawCation for initial discussion with Tele-Law (14454), your local District Legal Services Authority (NALSA 15100), or an enrolled advocate. This is routing information, not legal advice.',
};

export interface CaseSummaryInput {
  sanitizedStory: string;
  languageLabel: string;
  followUpAnswers: FollowUpAnswer[];
  matchedForums: Array<{ match: MatchedForum; forum: ForumEntry }>;
  legalAidReason: string | null;
  locale?: string;
  labels?: CaseSummaryLabels;
  localizedForumNames?: Record<string, string>;
}

export function buildLawyerCaseSummary(input: CaseSummaryInput): string {
  const labels = input.labels ?? DEFAULT_CASE_SUMMARY_LABELS;
  const locale = input.locale ?? 'en-IN';
  const today = new Date().toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const lines: string[] = [
    labels.title,
    `${labels.datePrepared}: ${today}`,
    `${labels.language}: ${input.languageLabel}`,
    '',
    `1. ${labels.sectionStory}:`,
    input.sanitizedStory.trim() || labels.notProvided,
  ];

  if (input.followUpAnswers.length > 0) {
    lines.push('', `2. ${labels.sectionFacts}:`);
    for (const item of input.followUpAnswers) {
      lines.push(`- ${item.question} -> ${item.answer}`);
    }
  }

  if (input.legalAidReason) {
    lines.push(
      '',
      `${input.followUpAnswers.length > 0 ? '3' : '2'}. ${labels.sectionLegalAid}:`,
      input.legalAidReason
    );
  }

  if (input.matchedForums.length > 0) {
    const sectionNum = (input.followUpAnswers.length > 0 ? 3 : 2) + (input.legalAidReason ? 1 : 0);
    lines.push('', `${sectionNum}. ${labels.sectionForums}:`);
    for (const [index, item] of input.matchedForums.entries()) {
      const helplineText = item.forum.helpline ? ` (${labels.helpline}: ${item.forum.helpline})` : '';
      const displayName = input.localizedForumNames?.[item.forum.id] || item.forum.forum_name;
      lines.push(
        `#${index + 1} ${displayName} — ${item.forum.is_binding ? labels.bindingOrder : labels.nonBinding}${helplineText}`
      );
    }
  }

  lines.push('', labels.note);

  return lines.join('\n');
}
