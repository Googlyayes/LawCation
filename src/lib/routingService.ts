import { GoogleGenAI } from '@google/genai';
import {
  detectUrgentLegalAidTriggers,
  matchForumsLocal,
} from './matcher.ts';
import { redactSensitiveNumbers } from './redact.ts';
import type {
  FollowUpAnswer,
  FollowUpQuestion,
  ForumEntry,
  LocalizedForumContent,
  MatchResponse,
  MatchedForum,
} from './types.ts';

const FORUM_TRANSLATION_CACHE = new Map<string, LocalizedForumContent>();

export function createGeminiClient(apiKey?: string): GoogleGenAI | null {
  const cleaned = apiKey?.trim();
  if (!cleaned || cleaned === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey: cleaned,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

export function sanitizeFollowUpAnswers(raw: unknown): FollowUpAnswer[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, 6)
    .filter(
      (item): item is { questionId: string; question: string; answer: string } =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as Record<string, unknown>).question === 'string' &&
        typeof (item as Record<string, unknown>).answer === 'string'
    )
    .map((item, idx) => ({
      questionId:
        typeof (item as Record<string, unknown>).questionId === 'string'
          ? String((item as Record<string, unknown>).questionId).slice(0, 80)
          : `a_${idx}`,
      question: item.question.slice(0, 240),
      answer: item.answer.slice(0, 120),
    }));
}

async function matchWithGemini(
  story: string,
  language: string,
  languageCode: string,
  followUpAnswers: FollowUpAnswer[],
  activeForums: ForumEntry[],
  ai: GoogleGenAI,
  englishHint: string
): Promise<MatchResponse> {
  const allowedIds = new Set(activeForums.map((f) => f.id));
  const isNonEnglish = languageCode !== 'en';

  const catalogSummary = activeForums.map((f) => ({
    id: f.id,
    forum_name: f.forum_name,
    category: f.category,
    is_binding: f.is_binding,
    plain_summary: f.plain_summary,
    keywords: f.keywords,
    prerequisite_step: f.prerequisite_step,
    required_documents: f.required_documents,
    limitation_rule: f.limitation_rule,
    warnings: f.warnings,
    followup_questions: f.followup_questions,
  }));

  const systemInstruction = [
    'You are LawCation, a calm, grounded legal forum-routing classifier for ordinary Indians.',
    'STRICT ZERO-HALLUCINATION RULES:',
    '1. ONLY select forum IDs that appear verbatim in the provided JSON forum catalog.',
    '2. NEVER invent laws, section numbers, filing fees, deadlines, URLs, or case citations.',
    '3. NEVER predict court outcomes or give legal advice.',
    '4. Always set triggerLegalAid = true if the user mentions arrest, detention, bail, violence, domestic abuse, criminal FIR, police brutality, urgent court or bank account freeze, complex multi-party dispute, or if confidence is low.',
    isNonEnglish
      ? `5. CRITICAL LANGUAGE RULE: The user selected ${language}. Write EVERY SINGLE user-facing string strictly in ${language} (using its native script, except Roman script for Hinglish): matches[].reason, legalAidReason, followUpQuestions[].question, followUpQuestions[].options[] (translate even Yes/No/Not sure!), and localizedForums[].* (forumName, prerequisiteStep, requiredDocuments[], limitationRule, warnings). Keep numbers, helpline digits (14448, 1915, 1930, 14454, 15100), rupee amounts, and official acronyms (RBI, UPI, NCH, FIR, DLSA, NALSA, RERA, CPGRAMS) intact. Do NOT leave English sentences.`
      : '5. Write EVERY reason, legalAidReason, follow-up question, and answer option in plain everyday English (1 sentence max per reason).',
    '6. Provide 2 to 4 short, clickable follow-up questions with 2 to 4 concise answer options each to narrow the facts (money amount, prior written complaint, incident timing, documents ready).',
    isNonEnglish
      ? '7. In localizedForums, return faithful translations ONLY for the exact forumIds you selected in matches (preserving every document item, deadline, and warning without adding or removing facts).'
      : '7. Return an empty array [] for localizedForums since the user chose English.',
  ].join('\n');

  const userPayload = JSON.stringify({
    intakeLanguage: language,
    story,
    followUpAnswers,
    verifiedForums: catalogSummary,
  });

  const interaction = await ai.interactions.create({
    model: 'gemini-3.5-flash-lite',
    system_instruction: systemInstruction,
    input: userPayload,
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          matches: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                forumId: { type: 'string' },
                reason: { type: 'string' },
              },
              required: ['forumId', 'reason'],
            },
          },
          followUpQuestions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                question: { type: 'string' },
                options: {
                  type: 'array',
                  items: { type: 'string' },
                },
              },
              required: ['question', 'options'],
            },
          },
          localizedForums: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                forumId: { type: 'string' },
                forumName: { type: 'string' },
                prerequisiteStep: { type: 'string' },
                requiredDocuments: {
                  type: 'array',
                  items: { type: 'string' },
                },
                limitationRule: { type: 'string' },
                warnings: { type: 'string' },
              },
              required: [
                'forumId',
                'forumName',
                'prerequisiteStep',
                'requiredDocuments',
                'limitationRule',
                'warnings',
              ],
            },
          },
          triggerLegalAid: { type: 'boolean' },
          legalAidReason: { type: 'string' },
          confidence: {
            type: 'string',
            enum: ['high', 'medium', 'low'],
          },
        },
        required: [
          'matches',
          'followUpQuestions',
          'localizedForums',
          'triggerLegalAid',
          'legalAidReason',
          'confidence',
        ],
      },
    },
  });

  const rawText = interaction.output_text?.trim();
  if (!rawText) {
    throw new Error('Empty model response');
  }

  const parsed = JSON.parse(rawText) as {
    matches?: Array<{ forumId?: string; reason?: string }>;
    followUpQuestions?: Array<{ question?: string; options?: string[] }>;
    localizedForums?: Array<Partial<LocalizedForumContent>>;
    triggerLegalAid?: boolean;
    legalAidReason?: string;
    confidence?: 'high' | 'medium' | 'low';
  };

  // Anti-hallucination hard gate: keep ONLY IDs present in src/data/forums.json
  const seen = new Set<string>();
  const validatedMatches: MatchedForum[] = [];
  for (const item of Array.isArray(parsed.matches) ? parsed.matches : []) {
    const id = typeof item.forumId === 'string' ? item.forumId.trim() : '';
    if (!id || !allowedIds.has(id) || seen.has(id)) continue;
    seen.add(id);
    validatedMatches.push({
      forumId: id,
      reason:
        typeof item.reason === 'string' && item.reason.trim()
          ? item.reason.trim().slice(0, 220)
          : activeForums.find((f) => f.id === id)?.plain_summary ?? '',
      score: Math.max(10 - validatedMatches.length * 2, 4),
    });
    if (validatedMatches.length >= 3) break;
  }

  const followUpQuestions: FollowUpQuestion[] = [];
  for (const [idx, q] of (
    Array.isArray(parsed.followUpQuestions) ? parsed.followUpQuestions : []
  ).entries()) {
    if (followUpQuestions.length >= 4) break;
    if (typeof q.question !== 'string' || !q.question.trim()) continue;
    const options = Array.isArray(q.options)
      ? q.options
          .filter((opt): opt is string => typeof opt === 'string' && opt.trim().length > 0)
          .map((opt) => opt.trim().slice(0, 56))
          .slice(0, 4)
      : [];
    if (options.length < 2) continue;
    followUpQuestions.push({
      id: `ai_q_${idx}`,
      question: q.question.trim().slice(0, 200),
      options,
    });
  }

  const confidence: 'high' | 'medium' | 'low' =
    parsed.confidence === 'high' || parsed.confidence === 'medium' || parsed.confidence === 'low'
      ? parsed.confidence
      : validatedMatches.length > 0
        ? 'medium'
        : 'low';

  const localizedForums: LocalizedForumContent[] = [];
  if (isNonEnglish && Array.isArray(parsed.localizedForums)) {
    for (const item of parsed.localizedForums) {
      const id = typeof item.forumId === 'string' ? item.forumId.trim() : '';
      if (!id || !allowedIds.has(id)) continue;
      if (
        typeof item.forumName !== 'string' ||
        !item.forumName.trim() ||
        typeof item.prerequisiteStep !== 'string' ||
        !item.prerequisiteStep.trim()
      ) {
        continue;
      }
      const normalized: LocalizedForumContent = {
        forumId: id,
        forumName: item.forumName.trim(),
        prerequisiteStep: item.prerequisiteStep.trim(),
        requiredDocuments: Array.isArray(item.requiredDocuments)
          ? item.requiredDocuments.filter((d): d is string => typeof d === 'string' && d.trim().length > 0)
          : [],
        limitationRule: typeof item.limitationRule === 'string' ? item.limitationRule.trim() : '',
        warnings: typeof item.warnings === 'string' ? item.warnings.trim() : '',
      };
      localizedForums.push(normalized);
      FORUM_TRANSLATION_CACHE.set(`${languageCode}:${id}`, normalized);
    }
  }

  // Combine AI safety flag with deterministic safety triggers without letting
  // English-only keyword scoring falsely mark non-English stories as low-confidence.
  const safetyInput = englishHint || story;
  const urgentCheck = detectUrgentLegalAidTriggers(safetyInput);
  const localCheck = matchForumsLocal(safetyInput, activeForums, followUpAnswers);
  const triggerLegalAid =
    Boolean(parsed.triggerLegalAid) ||
    urgentCheck.triggered ||
    validatedMatches.length === 0 ||
    confidence === 'low';

  const modelLegalAidReason = parsed.legalAidReason?.trim()
    ? parsed.legalAidReason.trim().slice(0, 260)
    : null;

  const legalAidReason = triggerLegalAid
    ? isNonEnglish && modelLegalAidReason
      ? modelLegalAidReason
      : urgentCheck.reason ||
        modelLegalAidReason ||
        'Speaking with a human legal-aid advisor is the safest next step for your situation.'
    : null;

  return {
    matches: validatedMatches.length > 0 ? validatedMatches : localCheck.matches,
    followUpQuestions:
      followUpQuestions.length >= 1 ? followUpQuestions : localCheck.followUpQuestions,
    triggerLegalAid,
    legalAidReason,
    confidence,
    source: 'gemini',
    localizedForums: isNonEnglish ? localizedForums : undefined,
  };
}

async function localizeForumsWithGemini(
  forumsToTranslate: ForumEntry[],
  language: string,
  languageCode: string,
  ai: GoogleGenAI
): Promise<LocalizedForumContent[]> {
  const results: LocalizedForumContent[] = [];
  const missing: ForumEntry[] = [];

  for (const forum of forumsToTranslate) {
    const cached = FORUM_TRANSLATION_CACHE.get(`${languageCode}:${forum.id}`);
    if (cached) {
      results.push(cached);
    } else {
      missing.push(forum);
    }
  }

  if (missing.length === 0) return results;

  const systemInstruction = [
    `You translate Indian legal forum records faithfully into ${language} (native script; Roman script only for Hinglish).`,
    'STRICT RULES:',
    '1. Do NOT add, invent, or remove facts, laws, fees, deadlines, URLs, or helpline digits.',
    '2. Keep exact helpline digits, day/year counts, rupee amounts, and acronyms (RBI, UPI, NCH, FIR, DLSA, NALSA, RERA, CPGRAMS).',
    '3. Keep the exact same number of items in requiredDocuments[] for each forum.',
    '4. Never leave untranslated English sentences.',
  ].join('\n');

  const inputPayload = JSON.stringify({
    targetLanguage: language,
    forums: missing.map((f) => ({
      forumId: f.id,
      forumName: f.forum_name,
      prerequisiteStep: f.prerequisite_step,
      requiredDocuments: f.required_documents,
      limitationRule: f.limitation_rule,
      warnings: f.warnings,
    })),
  });

  const interaction = await ai.interactions.create({
    model: 'gemini-3.5-flash-lite',
    system_instruction: systemInstruction,
    input: inputPayload,
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          forums: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                forumId: { type: 'string' },
                forumName: { type: 'string' },
                prerequisiteStep: { type: 'string' },
                requiredDocuments: {
                  type: 'array',
                  items: { type: 'string' },
                },
                limitationRule: { type: 'string' },
                warnings: { type: 'string' },
              },
              required: [
                'forumId',
                'forumName',
                'prerequisiteStep',
                'requiredDocuments',
                'limitationRule',
                'warnings',
              ],
            },
          },
        },
        required: ['forums'],
      },
    },
  });

  const rawText = interaction.output_text?.trim();
  if (!rawText) return results;

  const parsed = JSON.parse(rawText) as { forums?: Array<Partial<LocalizedForumContent>> };
  const allowedIds = new Set(missing.map((f) => f.id));

  for (const item of Array.isArray(parsed.forums) ? parsed.forums : []) {
    const id = typeof item.forumId === 'string' ? item.forumId.trim() : '';
    if (!id || !allowedIds.has(id)) continue;
    if (typeof item.forumName !== 'string' || !item.forumName.trim()) continue;
    const normalized: LocalizedForumContent = {
      forumId: id,
      forumName: item.forumName.trim(),
      prerequisiteStep: typeof item.prerequisiteStep === 'string' ? item.prerequisiteStep.trim() : '',
      requiredDocuments: Array.isArray(item.requiredDocuments)
        ? item.requiredDocuments.filter((d): d is string => typeof d === 'string' && d.trim().length > 0)
        : [],
      limitationRule: typeof item.limitationRule === 'string' ? item.limitationRule.trim() : '',
      warnings: typeof item.warnings === 'string' ? item.warnings.trim() : '',
    };
    FORUM_TRANSLATION_CACHE.set(`${languageCode}:${id}`, normalized);
    results.push(normalized);
  }

  return results;
}

export async function handleMatchRequest(
  body: Record<string, unknown>,
  activeForums: ForumEntry[],
  apiKey?: string
): Promise<{ status: number; data: MatchResponse | { error: string } }> {
  const rawStory = typeof body.story === 'string' ? body.story.trim() : '';
  const englishHint = typeof body.englishHint === 'string' ? body.englishHint.trim().slice(0, 1000) : '';
  const language = typeof body.language === 'string' ? body.language.slice(0, 32) : 'English';
  const languageCode = typeof body.languageCode === 'string' ? body.languageCode.slice(0, 12) : 'en';
  const followUpAnswers = sanitizeFollowUpAnswers(body.followUpAnswers);

  if (rawStory.length < 5) {
    return {
      status: 400,
      data: { error: 'Please share a brief description of your issue first.' },
    };
  }

  if (rawStory.length > 3000) {
    return {
      status: 400,
      data: { error: 'Please keep your description under 3,000 characters.' },
    };
  }

  // Defense-in-depth redaction before any AI call or matching
  const sanitizedStory = redactSensitiveNumbers(rawStory).sanitizedText;
  const gemini = createGeminiClient(apiKey);

  if (gemini) {
    try {
      const result = await matchWithGemini(
        sanitizedStory,
        language,
        languageCode,
        followUpAnswers,
        activeForums,
        gemini,
        englishHint
      );
      return { status: 200, data: result };
    } catch (err) {
      console.warn(
        'Gemini routing unavailable, using local grounded matcher:',
        err instanceof Error ? err.message : 'error'
      );
    }
  }

  const fallbackInput = englishHint ? redactSensitiveNumbers(englishHint).sanitizedText : sanitizedStory;
  const fallbackResult = matchForumsLocal(fallbackInput, activeForums, followUpAnswers);
  return { status: 200, data: fallbackResult };
}

export async function handleLocalizeForumsRequest(
  body: Record<string, unknown>,
  activeForums: ForumEntry[],
  apiKey?: string
): Promise<{ status: number; data: { localizedForums: LocalizedForumContent[] } }> {
  const language = typeof body.language === 'string' ? body.language.slice(0, 32) : 'English';
  const languageCode = typeof body.languageCode === 'string' ? body.languageCode.slice(0, 12) : 'en';
  const forumIds = Array.isArray(body.forumIds)
    ? body.forumIds.filter((id): id is string => typeof id === 'string').slice(0, 5)
    : [];

  if (languageCode === 'en' || forumIds.length === 0) {
    return { status: 200, data: { localizedForums: [] } };
  }

  const forumsToTranslate = activeForums.filter((f) => forumIds.includes(f.id));
  if (forumsToTranslate.length === 0) {
    return { status: 200, data: { localizedForums: [] } };
  }

  const gemini = createGeminiClient(apiKey);
  if (!gemini) {
    return { status: 200, data: { localizedForums: [] } };
  }

  try {
    const localizedForums = await localizeForumsWithGemini(
      forumsToTranslate,
      language,
      languageCode,
      gemini
    );
    return { status: 200, data: { localizedForums } };
  } catch (err) {
    console.warn('Forum localization unavailable:', err instanceof Error ? err.message : 'error');
    return { status: 200, data: { localizedForums: [] } };
  }
}
