import type { LanguageOption } from './types.ts';

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', speechLang: 'en-IN' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', speechLang: 'hi-IN' },
  { code: 'hi-Latn', label: 'Hinglish', nativeLabel: 'Hinglish', speechLang: 'en-IN' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்', speechLang: 'ta-IN' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు', speechLang: 'te-IN' },
  { code: 'bn', label: 'Bengali', nativeLabel: 'বাংলা', speechLang: 'bn-IN' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी', speechLang: 'mr-IN' },
  { code: 'gu', label: 'Gujarati', nativeLabel: 'ગુજરાતી', speechLang: 'gu-IN' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', speechLang: 'kn-IN' },
  { code: 'ml', label: 'Malayalam', nativeLabel: 'മലയാളം', speechLang: 'ml-IN' },
];

export interface ExampleChip {
  id: string;
  shortLabel: string;
  text: string;
}

export const EXAMPLE_STORIES: ExampleChip[] = [
  {
    id: 'upi-refund',
    shortLabel: 'Unauthorized UPI refund refused',
    text: 'My bank refused to refund an unauthorized UPI transaction of ₹18,500 even though I complained in writing over 35 days ago.',
  },
  {
    id: 'broken-laptop',
    shortLabel: 'Ordered laptop arrived broken',
    text: 'I ordered a laptop online for personal use and it arrived with a cracked screen. The seller and shopping app have ignored my refund emails.',
  },
  {
    id: 'frozen-account',
    shortLabel: 'Cyber cell froze my bank account',
    text: 'Cyber cell froze my bank account right after my tenant transferred monthly rent to me. I need urgent help to understand what to do next.',
  },
];

export function getLanguageByCode(code: string): LanguageOption {
  return SUPPORTED_LANGUAGES.find((lang) => lang.code === code) ?? SUPPORTED_LANGUAGES[0];
}
