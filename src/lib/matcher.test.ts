import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  getActiveForums,
  humanizeVerifyMarkers,
  isSafeHttpUrl,
  matchForumsLocal,
} from './matcher';
import { buildLawyerCaseSummary } from './caseSummary';
import type { ForumEntry } from './types';

const forumsPath = path.resolve(process.cwd(), 'src/data/forums.json');
const allForums = JSON.parse(fs.readFileSync(forumsPath, 'utf-8')) as ForumEntry[];

test('getActiveForums excludes Census 2027 and state statute placeholders', () => {
  const active = getActiveForums(allForums);
  assert.equal(active.length, 10);
  assert.ok(active.every((f) => !f.id.includes('placeholder')));
  assert.ok(active.every((f) => f.official_url !== 'VERIFY_BEFORE_LAUNCH'));
});

test('UPI unauthorized refund story routes to banking / RBI Ombudsman without placeholders', () => {
  const res = matchForumsLocal(
    'My bank refused to refund an unauthorized UPI transaction of ₹18,500 even though I complained in writing over 35 days ago.',
    allForums
  );
  assert.equal(res.triggerLegalAid, false);
  assert.equal(res.confidence, 'high');
  assert.ok(res.matches.length >= 2);
  const topIds = res.matches.map((m) => m.forumId);
  assert.ok(topIds.includes('rbi_integrated_ombudsman_cms'));
  assert.ok(topIds.includes('bank_grievance_nodal_officer'));
  assert.ok(res.followUpQuestions.length >= 2);
});

test('broken laptop online order routes to NCH and e-Jagriti', () => {
  const res = matchForumsLocal(
    'I ordered a laptop online for personal use and it arrived broken. The seller ignored my refund emails.',
    allForums
  );
  const topIds = res.matches.map((m) => m.forumId);
  assert.ok(topIds.includes('national_consumer_helpline_nch'));
  assert.ok(topIds.includes('e_jagriti_consumer_commissions'));
  assert.equal(res.triggerLegalAid, false);
});

test('cyber cell froze account triggers Path B legal-aid fallback AND relevant forums', () => {
  const res = matchForumsLocal(
    'Cyber cell froze my bank account after my tenant sent rent.',
    allForums
  );
  assert.equal(res.triggerLegalAid, true);
  assert.ok(res.legalAidReason && res.legalAidReason.toLowerCase().includes('freeze'));
  assert.ok(res.matches.some((m) => m.forumId === 'cyber_crime_ncrp_1930'));
});

test('arrest or violence always triggers Path B human legal aid', () => {
  const arrestRes = matchForumsLocal('Police arrested my brother without notice and filed a false FIR.', allForums);
  assert.equal(arrestRes.triggerLegalAid, true);

  const violenceRes = matchForumsLocal('I am facing domestic violence and threats at home.', allForums);
  assert.equal(violenceRes.triggerLegalAid, true);
});

test('follow-up answers dynamically prioritize RBI Ombudsman when 30+ days passed', () => {
  const res = matchForumsLocal('My bank debited wrong charges on my account.', allForums, [
    {
      questionId: 'q1',
      question: 'Have you already filed a written complaint with your bank and received a ticket number?',
      answer: 'Yes, 30+ days passed',
    },
  ]);
  assert.equal(res.matches[0]?.forumId, 'rbi_integrated_ombudsman_cms');
});

test('low confidence / vague story falls back safely to Path B human legal aid', () => {
  const res = matchForumsLocal('Hello I have a complicated issue with someone.', allForums);
  assert.equal(res.triggerLegalAid, true);
  assert.equal(res.confidence, 'low');
});

test('URL sanitizer blocks javascript and VERIFY_BEFORE_LAUNCH', () => {
  assert.equal(isSafeHttpUrl('https://cms.rbi.org.in'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('VERIFY_BEFORE_LAUNCH'), false);
  assert.doesNotMatch(humanizeVerifyMarkers('VERIFY_BEFORE_LAUNCH (confirm with DLSA)'), /VERIFY_BEFORE_LAUNCH/);
});

test('buildLawyerCaseSummary formats plain-English text cleanly', () => {
  const summary = buildLawyerCaseSummary({
    sanitizedStory: 'Bank froze my account after tenant sent rent.',
    languageLabel: 'English',
    followUpAnswers: [{ questionId: '1', question: 'When did it happen?', answer: 'This week' }],
    matchedForums: [],
    legalAidReason: 'Urgent account freeze requires human legal help.',
  });
  assert.match(summary, /LAWCATION — PLAIN-ENGLISH CASE SUMMARY/);
  assert.match(summary, /Tele-Law \(14454\)/);
  assert.match(summary, /NALSA 15100/);
});
