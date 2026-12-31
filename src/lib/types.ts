export interface ForumEntry {
  id: string;
  forum_name: string;
  category: string;
  plain_summary: string;
  keywords: string[];
  is_binding: boolean;
  binding_label: string;
  prerequisite_step: string;
  required_documents: string[];
  limitation_rule: string;
  official_url: string;
  helpline: string | null;
  escalation_if_unresolved: string;
  followup_questions: string[];
  warnings: string;
}

export type SupportedLanguageCode =
  | 'en'
  | 'hi'
  | 'hi-Latn'
  | 'ta'
  | 'te'
  | 'bn'
  | 'mr'
  | 'gu'
  | 'kn'
  | 'ml';

export interface LanguageOption {
  code: SupportedLanguageCode;
  label: string;
  nativeLabel: string;
  speechLang: string;
}

export interface RedactionCounts {
  phones: number;
  aadhaar: number;
  accounts: number;
}

export interface RedactionResult {
  sanitizedText: string;
  counts: RedactionCounts;
  totalRemoved: number;
}

export interface FollowUpQuestion {
  id: string;
  question: string;
  options: string[];
  sourceForumId?: string;
}

export interface FollowUpAnswer {
  questionId: string;
  question: string;
  answer: string;
}

export interface MatchedForum {
  forumId: string;
  reason: string;
  score: number;
}

export interface LocalizedForumContent {
  forumId: string;
  forumName: string;
  prerequisiteStep: string;
  requiredDocuments: string[];
  limitationRule: string;
  warnings: string;
}

export interface MatchResponse {
  matches: MatchedForum[];
  followUpQuestions: FollowUpQuestion[];
  triggerLegalAid: boolean;
  legalAidReason: string | null;
  confidence: 'high' | 'medium' | 'low';
  source: 'gemini' | 'local';
  localizedForums?: LocalizedForumContent[];
}

export type FlowStep = 'language' | 'intake' | 'matching' | 'followup' | 'results';

export type ResultsViewMode = 'forums' | 'legal_aid';
