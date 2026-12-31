import type {
  FollowUpAnswer,
  FollowUpQuestion,
  ForumEntry,
  MatchResponse,
  MatchedForum,
} from './types.ts';

const URGENT_TRIGGER_PATTERNS: Array<{ pattern: RegExp; reason: string; isAccountFreeze?: boolean }> = [
  {
    pattern: /\b(arrest|arrested|detained|lockup|custody|bail|remand|jail|prison)\b/i,
    reason: 'Your story mentions an arrest, detention, or custody situation, which needs immediate human legal help.',
  },
  {
    pattern: /\b(violence|assault|beaten|domestic violence|dowry|abuse|threatened to kill|murder|homicide|rape|sexual assault|kidnap|extortion)\b/i,
    reason: 'Your story describes violence, threats, or personal safety risks. A human legal-aid advisor can help safely and urgently.',
  },
  {
    pattern: /\b(criminal fir|fir filed|fir registered|false fir|false case|police station|police complaint|police brutality|custodial torture|chargesheet)\b/i,
    reason: 'Your story involves a criminal FIR or police action, where speaking with a qualified lawyer or legal-aid panel is safest.',
  },
  {
    pattern: /\b(court freeze|urgent freeze|account frozen|froze my (bank )?account|bank account (was )?frozen|freeze on my account|lien mark|cyber cell froze|seized my account)\b/i,
    reason: 'Your story mentions an urgent bank account or court freeze, which often needs a human lawyer to respond quickly.',
    isAccountFreeze: true,
  },
  {
    pattern: /\b(high court|supreme court|eviction notice|land title dispute|property partition|divorce|child custody|complex dispute|multiple courts)\b/i,
    reason: 'This looks like a complex legal matter that benefits from personalized advice from an enrolled advocate or legal-aid panel.',
  },
];

const CATEGORY_SIGNALS: Array<{ forumId: string; pattern: RegExp; weight: number }> = [
  {
    forumId: 'bank_grievance_nodal_officer',
    pattern: /\b(bank|upi|atm|credit card|debit card|netbanking|nbfc|wallet|loan|emi|charge|unauthorized|failed transaction|wrong deduction|refund|nodal officer|account|cheque|kiosk)\b/i,
    weight: 4,
  },
  {
    forumId: 'rbi_integrated_ombudsman_cms',
    pattern: /\b(rbi|ombudsman|cms portal|rb-ios|30 days|35 days|no reply|refused to refund|bank refused|bank ignored|bank not replying|credit bureau|cibil|nbfc|unauthorized upi|credit card|failed upi|14448)\b/i,
    weight: 5,
  },
  {
    forumId: 'national_consumer_helpline_nch',
    pattern: /\b(order|ordered|laptop|phone|mobile|product|item|delivery|delivered|broken|cracked|damaged|defective|seller|brand|company|amazon|flipkart|online shopping|e-commerce|refund|replacement|warranty|booking|flight|hotel|ticket|cancelled|service provider|nch|1915)\b/i,
    weight: 4,
  },
  {
    forumId: 'e_jagriti_consumer_commissions',
    pattern: /\b(consumer court|consumer commission|e-jagriti|e-daakhil|dcdrc|scdrc|ncdrc|compensation|ignored my refund|refused refund|formal case|binding order|warranty|defective|cracked screen|laptop|hospital|insurance denied|unfair trade|deficiency in service)\b/i,
    weight: 3.5,
  },
  {
    forumId: 'cyber_crime_ncrp_1930',
    pattern: /\b(cyber|cyber cell|scam|scammed|fraud|phishing|otp|digital arrest|hacked|stolen|impersonat|deepfake|online harassment|blackmail|sextortion|telegram task|investment scam|1930|ncrp|froze|frozen|tenant sent rent|lien)\b/i,
    weight: 6,
  },
  {
    forumId: 'cpgrams',
    pattern: /\b(government|govt|ministry|department|pension|passport|ration card|municipal|collector|tehsildar|public authority|government office|not responding|cpgrams|pg portal|darpg|delay in service)\b/i,
    weight: 5,
  },
  {
    forumId: 'rera',
    pattern: /\b(builder|flat|apartment|possession|handover|stalled project|carpet area|rera|homebuyer|developer|real estate|promoter|allotment|agreement for sale|delayed handover|housing project)\b/i,
    weight: 6,
  },
  {
    forumId: 'lok_adalat_nalsa_pre_litigation',
    pattern: /\b(lok adalat|settlement|compromise|electricity bill|water bill|power bill|traffic challan|challan|loan settlement|insurance claim|mutual agreement|pre-litigation|nalsa|dlsa|15100|free legal aid|utility bill)\b/i,
    weight: 5,
  },
  {
    forumId: 'state_human_rights_commissions',
    pattern: /\b(human rights|shrc|nhrc|hrcnet|police brutality|custodial|torture|illegal arrest|lockup|prisoner|public servant negligence|excessive force|14433)\b/i,
    weight: 6,
  },
  {
    forumId: 'labour_commissioner_samadhan',
    pattern: /\b(salary|wages|unpaid|employer|boss|company fired|fired|terminated|termination|layoff|laid off|gratuity|bonus|overtime|maternity|labour|labor|samadhan|workplace|hr refused|notice period|full and final)\b/i,
    weight: 6,
  },
];

export const DEFAULT_FOLLOWUP_QUESTIONS: FollowUpQuestion[] = [
  {
    id: 'default_amount',
    question: 'Roughly how much money is involved?',
    options: ['No money / rights issue', 'Under ₹50,000', '₹50,000 to ₹50 lakh', 'Above ₹50 lakh'],
  },
  {
    id: 'default_complained',
    question: 'Have you already raised this in writing with the bank, seller, or office?',
    options: ['Yes, 30+ days passed', 'Yes, got an unsatisfactory reply', 'No, not yet'],
  },
  {
    id: 'default_when',
    question: 'When did this problem happen?',
    options: ['Within the last few days', '1 to 12 months ago', '1 to 2 years ago', 'Over 2 years ago'],
  },
  {
    id: 'default_docs',
    question: 'Do you have receipts, screenshots, or written replies on hand?',
    options: ['Yes, ready', 'Some of them', 'No documents yet'],
  },
];

/**
 * Excludes placeholder entries (e.g. Census 2027 language placeholder or state
 * statute placeholder) so they are never shown as active forums.
 */
export function getActiveForums(allForums: ForumEntry[]): ForumEntry[] {
  return allForums.filter((forum) => {
    const isPlaceholderId = forum.id.toLowerCase().includes('placeholder');
    const isPlaceholderName = forum.forum_name.toUpperCase().startsWith('PLACEHOLDER');
    const isInvalidUrl = forum.official_url === 'VERIFY_BEFORE_LAUNCH';
    return !isPlaceholderId && !isPlaceholderName && !isInvalidUrl;
  });
}

export function detectUrgentLegalAidTriggers(story: string): {
  triggered: boolean;
  reason: string | null;
  isAccountFreeze: boolean;
} {
  for (const rule of URGENT_TRIGGER_PATTERNS) {
    if (rule.pattern.test(story)) {
      return {
        triggered: true,
        reason: rule.reason,
        isAccountFreeze: Boolean(rule.isAccountFreeze),
      };
    }
  }
  return { triggered: false, reason: null, isAccountFreeze: false };
}

function tokenize(text: string): Set<string> {
  const stopWords = new Set([
    'the', 'and', 'for', 'with', 'that', 'this', 'from', 'have', 'has', 'had',
    'was', 'were', 'are', 'but', 'not', 'you', 'your', 'they', 'their', 'them',
    'after', 'before', 'about', 'into', 'over', 'even', 'though', 'my', 'me',
    'our', 'been', 'will', 'would', 'could', 'should', 'what', 'when', 'where',
    'who', 'how', 'need', 'help', 'got', 'sent', 'did', 'does', 'all', 'any',
  ]);
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length >= 3 && !stopWords.has(token));
  return new Set(tokens);
}

/**
 * Turns a forum's follow-up prompt string into a clean clickable question object.
 */
export function parseFollowUpQuestion(
  raw: string,
  index: number,
  sourceForumId?: string
): FollowUpQuestion {
  const trimmed = raw.trim();
  const parenMatch = trimmed.match(/^(.*?\?)\s*\(([^)]+)\)\s*$/);

  if (parenMatch) {
    const questionText = parenMatch[1].trim();
    const rawOptions = parenMatch[2].trim();
    if (rawOptions.includes('/')) {
      const options = rawOptions
        .split('/')
        .map((part) => part.trim().replace(/\s*->\s*/g, ' — '))
        .filter((part) => part.length > 0 && part.length <= 48)
        .slice(0, 4);
      if (options.length >= 2) {
        return {
          id: `${sourceForumId ?? 'q'}_${index}`,
          question: questionText,
          options,
          sourceForumId,
        };
      }
    }
  }

  const lower = trimmed.toLowerCase();
  if (lower.includes('which state or union territory')) {
    return {
      id: `${sourceForumId ?? 'q'}_${index}`,
      question: trimmed,
      options: ['I know the State/UT', 'Not sure yet'],
      sourceForumId,
    };
  }
  if (lower.includes('pending in a court') && lower.includes('pre-litigation')) {
    return {
      id: `${sourceForumId ?? 'q'}_${index}`,
      question: trimmed,
      options: ['Pre-litigation dispute', 'Already pending in court', 'Not sure'],
      sourceForumId,
    };
  }
  if (lower.includes('unpaid wages') && lower.includes('illegal termination')) {
    return {
      id: `${sourceForumId ?? 'q'}_${index}`,
      question: trimmed,
      options: ['Unpaid wages / gratuity / bonus', 'Illegal termination / lay-off', 'Other workplace issue'],
      sourceForumId,
    };
  }
  if (lower.includes('central-controlled establishment')) {
    return {
      id: `${sourceForumId ?? 'q'}_${index}`,
      question: trimmed,
      options: ['Private / State-regulated company', 'Bank / railway / central PSU', 'Not sure'],
      sourceForumId,
    };
  }
  if (lower.includes('mutual compromise')) {
    return {
      id: `${sourceForumId ?? 'q'}_${index}`,
      question: trimmed,
      options: ['Yes, open to compromise', 'Public utility service issue', 'No, want formal decision'],
      sourceForumId,
    };
  }

  return {
    id: `${sourceForumId ?? 'q'}_${index}`,
    question: trimmed.replace(/\s*\([^)]*\)\s*$/, ''),
    options: ['Yes', 'No', 'Not sure'],
    sourceForumId,
  };
}

function buildReasonForForum(forum: ForumEntry, storyLower: string): string {
  switch (forum.id) {
    case 'bank_grievance_nodal_officer':
      return 'First formal step for bank, UPI, card, or loan disputes before escalating to the RBI Ombudsman.';
    case 'rbi_integrated_ombudsman_cms':
      return storyLower.includes('30') || storyLower.includes('35') || storyLower.includes('refus')
        ? 'Matches an unresolved bank or UPI dispute where the bank refused relief or did not reply within 30 days.'
        : 'Covers unresolved service complaints against RBI-regulated banks, NBFCs, wallets, and credit bureaus.';
    case 'national_consumer_helpline_nch':
      return 'A quick, free pre-litigation option to push sellers or e-commerce platforms for a refund or replacement.';
    case 'e_jagriti_consumer_commissions':
      return 'Official online court for binding orders and compensation on defective goods or deficient services.';
    case 'cyber_crime_ncrp_1930':
      return storyLower.includes('froze') || storyLower.includes('frozen') || storyLower.includes('cyber cell')
        ? 'Relevant where a cyber cell freeze or financial fraud report is involved — check acknowledgement details and get legal aid for unfreezing.'
        : 'Immediate 24x7 reporting portal and helpline (1930) for online scams, UPI frauds, and cyber offences.';
    case 'cpgrams':
      return 'Matches complaints about delayed or unresponsive Central or State government departments and public services.';
    case 'rera':
      return 'Dedicated state-level regulator for homebuyer disputes such as delayed possession, refunds, or builder defaults.';
    case 'lok_adalat_nalsa_pre_litigation':
      return 'Free settlement forum for bank loans, utility bills, traffic challans, and eligible pre-litigation compromises.';
    case 'state_human_rights_commissions':
      return 'Free statutory commission for complaints involving human rights violations or negligence by public servants.';
    case 'labour_commissioner_samadhan':
      return 'Official conciliation portal for unpaid salary, gratuity, bonus, or wrongful termination disputes.';
    default:
      return forum.plain_summary;
  }
}

function applyFollowUpAdjustments(
  scores: Map<string, number>,
  answers: FollowUpAnswer[]
): { forceLegalAid: boolean; legalAidNote: string | null } {
  let forceLegalAid = false;
  let legalAidNote: string | null = null;

  const bump = (id: string, delta: number) => {
    scores.set(id, (scores.get(id) ?? 0) + delta);
  };

  for (const item of answers) {
    const q = item.question.toLowerCase();
    const a = item.answer.toLowerCase();

    if (q.includes('30 days') || q.includes('already filed a written complaint') || q.includes('already complain to the bank')) {
      if (a.includes('30+') || a.includes('dissatisfied') || a === 'yes') {
        bump('rbi_integrated_ombudsman_cms', 14);
        bump('bank_grievance_nodal_officer', -4);
      } else if (a.includes('no') || a.includes('waiting') || a.includes('not yet')) {
        bump('bank_grievance_nodal_officer', 10);
      }
    }

    if (q.includes('quick, free, non-binding resolution')) {
      if (a === 'yes') {
        bump('national_consumer_helpline_nch', 5);
      } else if (a === 'no') {
        bump('e_jagriti_consumer_commissions', 5);
      }
    }

    if (q.includes('nearly 2 years') || q.includes('within 2 years')) {
      if (a.includes('e-jagriti') || a.includes('condonation')) {
        bump('e_jagriti_consumer_commissions', 6);
      }
    }

    if (q.includes('how much did you actually pay') || q.includes('how much money is involved')) {
      if (a.includes('above ₹50 lakh') || a.includes('₹30 lakh') || a.includes('₹2 crore')) {
        bump('e_jagriti_consumer_commissions', 3);
        if (q.includes('consequential loss') && a === 'yes') {
          bump('e_jagriti_consumer_commissions', 4);
          bump('rbi_integrated_ombudsman_cms', -2);
        }
      }
    }

    if (q.includes('already filed or decided in any consumer commission') && a === 'yes') {
      bump('rbi_integrated_ombudsman_cms', -6);
      forceLegalAid = true;
      legalAidNote = 'Because this dispute may already be pending in another court or forum, a human lawyer can advise you on next steps.';
    }

    if (q.includes('divorce or a non-compoundable') && a === 'yes') {
      bump('lok_adalat_nalsa_pre_litigation', -8);
      forceLegalAid = true;
      legalAidNote = 'Divorce and non-compoundable criminal matters fall outside Lok Adalat jurisdiction and need a human lawyer.';
    }

    if (q.includes('pending in any court') && a.includes('excluded')) {
      bump('cpgrams', -6);
      bump('state_human_rights_commissions', -6);
      forceLegalAid = true;
      legalAidNote = 'Matters already pending before a court are excluded from these portals. Please consult a human lawyer or Tele-Law.';
    }
  }

  return { forceLegalAid, legalAidNote };
}

export function matchForumsLocal(
  story: string,
  allForums: ForumEntry[],
  followUpAnswers: FollowUpAnswer[] = []
): MatchResponse {
  const activeForums = getActiveForums(allForums);
  const storyLower = story.toLowerCase();
  const storyTokens = tokenize(story);

  const urgentCheck = detectUrgentLegalAidTriggers(story);
  const scores = new Map<string, number>();

  for (const forum of activeForums) {
    let score = 0;

    // 1. Phrase keyword matching from forums.json
    for (const kw of forum.keywords) {
      const kwLower = kw.toLowerCase();
      if (storyLower.includes(kwLower)) {
        score += kwLower.includes(' ') ? 6 : 3.5;
      } else {
        const kwTokens = tokenize(kwLower);
        let overlap = 0;
        for (const t of kwTokens) {
          if (storyTokens.has(t)) overlap += 1;
        }
        if (kwTokens.size > 0 && overlap > 0) {
          score += (overlap / kwTokens.size) * 2.5;
        }
      }
    }

    // 2. Domain phrase signals for everyday phrasing
    for (const signal of CATEGORY_SIGNALS) {
      if (signal.forumId === forum.id) {
        const matches = story.match(new RegExp(signal.pattern.source, 'gi'));
        if (matches) {
          const uniqueCount = Math.min(new Set(matches.map((m) => m.toLowerCase())).size, 4);
          score += uniqueCount * signal.weight;
        }
      }
    }

    // 3. Summary token overlap (gentle tiebreaker)
    const summaryTokens = tokenize(forum.plain_summary);
    let summaryHits = 0;
    for (const t of storyTokens) {
      if (summaryTokens.has(t)) summaryHits += 1;
    }
    score += Math.min(summaryHits * 0.6, 3);

    scores.set(forum.id, score);
  }

  // Contextual pairing for frozen bank accounts from cyber cell
  if (urgentCheck.isAccountFreeze) {
    scores.set('cyber_crime_ncrp_1930', (scores.get('cyber_crime_ncrp_1930') ?? 0) + 7);
    scores.set('bank_grievance_nodal_officer', (scores.get('bank_grievance_nodal_officer') ?? 0) + 5);
    scores.set('rbi_integrated_ombudsman_cms', (scores.get('rbi_integrated_ombudsman_cms') ?? 0) + 2);
  }

  // Subtle prerequisite nudges on raw initial story
  if (/\b(30\+|35 days|over 30|more than 30|refused|rejected|not replying|no reply)\b/i.test(storyLower)) {
    if ((scores.get('bank_grievance_nodal_officer') ?? 0) > 2) {
      scores.set('rbi_integrated_ombudsman_cms', (scores.get('rbi_integrated_ombudsman_cms') ?? 0) + 4);
    }
  }

  const followUpEffect = applyFollowUpAdjustments(scores, followUpAnswers);

  const ranked = activeForums
    .map((forum) => ({ forum, score: scores.get(forum.id) ?? 0 }))
    .filter((entry) => entry.score >= 2.5)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const topScore = ranked[0]?.score ?? 0;
  let confidence: 'high' | 'medium' | 'low' = 'low';
  if (topScore >= 8) {
    confidence = 'high';
  } else if (topScore >= 4.5) {
    confidence = 'medium';
  }

  const matches: MatchedForum[] = ranked.map((entry) => ({
    forumId: entry.forum.id,
    reason: buildReasonForForum(entry.forum, storyLower),
    score: Math.round(entry.score * 10) / 10,
  }));

  // Build 3 concise, targeted follow-up questions grounded in top matched forums
  const followUpQuestions: FollowUpQuestion[] = [];
  const seenQuestions = new Set<string>();

  for (const entry of ranked.slice(0, 2)) {
    for (let i = 0; i < entry.forum.followup_questions.length; i += 1) {
      if (followUpQuestions.length >= 3) break;
      const parsed = parseFollowUpQuestion(entry.forum.followup_questions[i], i, entry.forum.id);
      const key = parsed.question.toLowerCase();
      if (!seenQuestions.has(key)) {
        seenQuestions.add(key);
        followUpQuestions.push(parsed);
      }
    }
  }

  // Always include 1 practical documents/amount question if room remains
  if (followUpQuestions.length < 3) {
    for (const def of DEFAULT_FOLLOWUP_QUESTIONS) {
      if (followUpQuestions.length >= 3) break;
      if (!seenQuestions.has(def.question.toLowerCase())) {
        seenQuestions.add(def.question.toLowerCase());
        followUpQuestions.push(def);
      }
    }
  }

  const triggerLegalAid =
    urgentCheck.triggered || followUpEffect.forceLegalAid || confidence === 'low' || matches.length === 0;

  let legalAidReason: string | null = null;
  if (urgentCheck.triggered) {
    legalAidReason = urgentCheck.reason;
  } else if (followUpEffect.forceLegalAid) {
    legalAidReason = followUpEffect.legalAidNote;
  } else if (confidence === 'low' || matches.length === 0) {
    legalAidReason =
      'We are not fully confident that a single online portal covers your situation. Speaking with a human legal-aid advisor is the safest next step.';
  }

  return {
    matches,
    followUpQuestions: followUpQuestions.slice(0, 4),
    triggerLegalAid,
    legalAidReason,
    confidence,
    source: 'local',
  };
}

/**
 * Replaces developer placeholder tags inside forum strings with calm,
 * plain-English guidance so end users never see raw ALL_CAPS tokens.
 */
export function humanizeVerifyMarkers(text: string): string {
  if (!text) return '';
  if (text.startsWith('VERIFY_BEFORE_LAUNCH')) {
    const detail = text.match(/\(([^)]+)\)/);
    if (detail) {
      return `Please verify current requirements directly: ${detail[1]}.`;
    }
    return 'Please confirm the latest details directly on the official portal or with your local DLSA.';
  }
  return text.replace(
    /VERIFY_BEFORE_LAUNCH/g,
    'subject to confirmation on the official portal'
  );
}

/**
 * Only allows safe http/https URLs in rendered anchor href attributes.
 */
export function isSafeHttpUrl(url: string | null | undefined): boolean {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function formatHelplineHref(helpline: string | null): string | null {
  if (!helpline) return null;
  const cleaned = helpline.replace(/[^\d+]/g, '');
  return cleaned ? `tel:${cleaned}` : null;
}
