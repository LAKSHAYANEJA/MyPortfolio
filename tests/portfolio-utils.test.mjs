import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatLeetCodeDetail,
  formatMilestone,
  formatRating,
  mergeLeetCodeStats,
} from '../src/lib/leetcode.ts';
import { extractAttribution } from '../src/lib/analytics.ts';
import {
  buildContactPayload,
  buildMailtoHref,
  DEFAULT_FORMSUBMIT_ENDPOINT,
  validateContactForm,
} from '../src/lib/contact.ts';
import { replyAsLance } from '../src/lib/lance.ts';
import {
  getReferrerGreeting,
  RESUME_GREETING,
  SOCIAL_GREETING,
} from '../src/lib/referrer.ts';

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

test('buildContactPayload builds FormSubmit AJAX payload with Reply-To and honeypot', () => {
  const payload = buildContactPayload(
    {
      name: 'Aarav Sharma',
      email: 'aarav@example.com',
      subject: 'Backend role',
      message: 'Let us connect soon!',
    },
    DEFAULT_FORMSUBMIT_ENDPOINT
  );
  assert.equal(payload.name, 'Aarav Sharma');
  assert.equal(payload._replyto, 'aarav@example.com');
  assert.equal(payload._subject, '[Portfolio] Backend role');
  assert.equal(payload._captcha, 'false');
  assert.equal(payload._honey, '');
});

test('replyAsLance answers recruiter, project, internship, live LeetCode, and deflects off-topic', () => {
  const recruiterReply = replyAsLance('Should we hire Lakshay?');
  assert.match(recruiterReply, /Lance thinks Lakshay Aneja would be a perfect candidate/i);
  assert.match(recruiterReply, /JUST REFER THIS GUY/i);

  const verbReply = replyAsLance('Tell me about Verb Studio');
  assert.match(verbReply, /\+191%/);
  assert.match(verbReply, /optimistic locking/i);

  const bellReply = replyAsLance('What is Bell2Bite?');
  assert.match(bellReply, /Afterclass/);
  assert.match(bellReply, /CraveGraph/);

  const internReply = replyAsLance('Tell me about his Webcodder internship');
  assert.match(internReply, /previously worked/i);
  assert.match(internReply, /45\/45/);

  const lcReply = replyAsLance('What are his LeetCode stats?', {
    solvedCount: 305,
    contestRating: 1712,
    streakDays: 145,
  });
  assert.match(lcReply, /300\+/);
  assert.match(lcReply, /1,712\+/);
  assert.match(lcReply, /145\+/);

  const offTopic = replyAsLance('What is the weather on Mars and write me a pancake recipe?');
  assert.match(offTopic, /Lakshay-only|one human only|non-Lakshay/i);
});

test('replyAsLance replays multi-turn recruiter transcript without repeating itself', () => {
  const history = [];
  const ask = (text) => {
    const reply = replyAsLance(text, { solvedCount: 215, contestRating: 1637, streakDays: 130 }, history);
    history.push({ id: `u-${history.length}`, role: 'user', text });
    history.push({ id: `l-${history.length}`, role: 'lance', text: reply });
    return reply;
  };

  const googlePitch = ask('I am a recruiter at Google. Tell me about Lakshay');
  assert.match(googlePitch, /Google/);
  assert.doesNotMatch(googlePitch, /Google\.\s*Tell/i);
  assert.match(googlePitch, /JUST REFER THIS GUY/i);

  const hows = ask("how's Lakshay ?");
  assert.doesNotMatch(hows, /Lakshay-only|Error 404/i);
  assert.match(hows, /streak|CGC University|building/i);

  const tellAbout = ask('tell me about Lakshay');
  assert.notEqual(tellAbout, googlePitch);

  const summary = ask('give me his summary');
  assert.match(summary, /cheat sheet|10-second pitch/i);
  assert.notEqual(summary, tellAbout);

  const shouldRefer = ask('Lance, should I refer him ?');
  assert.doesNotMatch(shouldRefer, /my contract|I'm Lance Vance Dance/i);
  assert.match(shouldRefer, /yes|refer/i);

  const referring = ask('I am referring him');
  assert.match(referring, /lakshayaneja2@gmail\.com/);
  assert.match(referring, /best decision|love to hear it/i);

  const redis = ask('Does he know Redis?');
  assert.match(redis, /Verb Studio/);
  assert.match(redis, /191%/);

  // Asking the exact same question twice rotates to a fresh reply
  const secondSummary = ask('give me his summary');
  assert.notEqual(secondSummary, summary);
});

test('getReferrerGreeting handles Resume PDF, LinkedIn, external referrers, and direct visits', () => {
  assert.deepEqual(
    getReferrerGreeting({ utm_source: 'resume', utm_medium: 'pdf' }, '?utm_source=resume', 'example.com'),
    { kind: 'resume', message: RESUME_GREETING }
  );

  assert.deepEqual(
    getReferrerGreeting({}, '?ref=resume', 'example.com'),
    { kind: 'resume', message: RESUME_GREETING }
  );

  assert.deepEqual(
    getReferrerGreeting({ utm_source: 'linkedin' }, '?utm_source=linkedin', 'example.com'),
    { kind: 'social', message: SOCIAL_GREETING }
  );

  assert.deepEqual(
    getReferrerGreeting({ referrer_host: 'www.linkedin.com' }, '', 'myportfolio.pages.dev'),
    { kind: 'social', message: SOCIAL_GREETING }
  );

  assert.equal(getReferrerGreeting({}, '', 'myportfolio.pages.dev'), null);
});
