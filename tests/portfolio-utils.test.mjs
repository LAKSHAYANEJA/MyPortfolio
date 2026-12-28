import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatLeetCodeDetail,
  formatMilestone,
  formatRating,
  mergeLeetCodeStats,
} from '../src/lib/leetcode.ts';
import { extractAttribution } from '../src/lib/analytics.ts';
import { buildMailtoHref, validateContactForm } from '../src/lib/contact.ts';

const BASELINE = {
  username: 'lakshayaneja',
  solvedCount: 200,
  contestRating: 1637,
  streakDays: 100,
  updatedAt: '2026-12-28',
};

test('formatMilestone rounds down to the latest hundred', () => {
  assert.equal(formatMilestone(200), '200+');
  assert.equal(formatMilestone(247), '200+');
  assert.equal(formatMilestone(299), '200+');
  assert.equal(formatMilestone(300), '300+');
  assert.equal(formatMilestone(1050), '1,000+');
  assert.equal(formatMilestone(45), '45+');
  assert.equal(formatMilestone(0), '0');
  assert.equal(formatMilestone(Number.NaN), '0');
});

test('formatRating formats positive ratings with commas', () => {
  assert.equal(formatRating(1637), '1,637+');
  assert.equal(formatRating(1842.6), '1,842+');
  assert.equal(formatRating(0), 'Unrated');
});

test('formatLeetCodeDetail produces concise achievement copy', () => {
  assert.equal(
    formatLeetCodeDetail(BASELINE),
    '1,637+ contest rating · 200+ problems solved · 100+ day streak'
  );
  assert.equal(
    formatLeetCodeDetail({ ...BASELINE, solvedCount: 312, contestRating: 1755, streakDays: 140 }),
    '1,755+ contest rating · 300+ problems solved · 140+ day streak'
  );
});

test('mergeLeetCodeStats accepts valid updates and ignores malformed payloads', () => {
  // Valid milestone jump + updated contest rating (including a small rating dip)
  assert.deepEqual(
    mergeLeetCodeStats(BASELINE, {
      solvedCount: 304,
      contestRating: 1615,
      streakDays: 122,
      updatedAt: '2027-01-15',
    }),
    {
      username: 'lakshayaneja',
      solvedCount: 304,
      contestRating: 1615,
      streakDays: 122,
      updatedAt: '2027-01-15',
    }
  );

  // Never downgrade solved count or accept nonsensical ratings / garbage payloads
  assert.deepEqual(
    mergeLeetCodeStats(BASELINE, {
      solvedCount: 5,
      contestRating: 99999,
      streakDays: -1,
      updatedAt: '',
    }),
    BASELINE
  );

  assert.deepEqual(mergeLeetCodeStats(BASELINE, null), BASELINE);
  assert.deepEqual(mergeLeetCodeStats(BASELINE, 'bad-json'), BASELINE);
});

test('extractAttribution captures sanitized UTM tags and referrer hostname', () => {
  const result = extractAttribution(
    '?utm_source=linkedin&utm_medium=profile&utm_campaign=backend-2027&extra=ignored',
    'https://www.linkedin.com/in/lakshayaneja4976/',
    '/'
  );

  assert.deepEqual(result, {
    utm_source: 'linkedin',
    utm_medium: 'profile',
    utm_campaign: 'backend-2027',
    referrer_host: 'www.linkedin.com',
    landing_path: '/',
  });
});

test('extractAttribution strips unexpected characters and handles invalid referrers', () => {
  const result = extractAttribution(
    '?utm_source=resume<script>alert(1)</script>',
    'not-a-valid-url',
    '/home'
  );

  assert.equal(result.utm_source, 'resumescriptalert1/script');
  assert.equal(result.referrer_host, undefined);
  assert.equal(result.landing_path, '/home');
});

test('validateContactForm validates required fields and email format', () => {
  const emptyErrors = validateContactForm({
    name: '',
    email: 'not-an-email',
    subject: 'Hi',
    message: 'Short',
  });
  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.subject);
  assert.ok(emptyErrors.message);

  const validErrors = validateContactForm({
    name: 'Aarav Sharma',
    email: 'aarav@example.com',
    subject: 'Backend Engineer role',
    message: 'Would love to connect about an upcoming software engineering opportunity.',
  });
  assert.deepEqual(validErrors, {});
});

test('buildMailtoHref encodes subject and message body cleanly', () => {
  const href = buildMailtoHref('lakshayaneja2@gmail.com', {
    name: 'Aarav Sharma',
    email: 'aarav@example.com',
    subject: 'Hello Lakshay',
    message: 'Checking in about Verb Studio.',
  });
  assert.ok(href.startsWith('mailto:lakshayaneja2@gmail.com?'));
  assert.ok(href.includes('subject=Hello%20Lakshay'));
  assert.ok(href.includes('From%3A%20Aarav%20Sharma'));
  assert.ok(href.includes('Reply-To%3A%20aarav%40example.com'));
  assert.ok(!href.includes('+'));
});
