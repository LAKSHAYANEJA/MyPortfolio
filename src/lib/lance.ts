import type { LeetCodeStats } from './leetcode.ts';

export interface LanceMessage {
  id: string;
  role: 'lance' | 'user';
  text: string;
}

export const LANCE_QUICK_PROMPTS = [
  'Why hire Lakshay?',
  'Give me a quick summary',
  'Does he know Redis?',
  'Tell me about Verb Studio',
  'Webcodder internship?',
  'I want to refer him!',
] as const;

export const LANCE_INTRO =
  "Yo — I'm Lance Vance Dance, Lakshay Aneja's completely unbiased hype-bot. 😎 Ask me anything about his projects, specific tech skills, Webcodder internship, LeetCode grind, or why your team should hire him. (Off-topic stuff? Not my department, pal.)";

const COMPANY_STOPWORDS = new Set([
  'a',
  'an',
  'the',
  'my',
  'our',
  'your',
  'this',
  'that',
  'home',
  'work',
  'all',
  'least',
  'heart',
  'lakshay',
  'present',
  'college',
  'school',
  'university',
  'here',
  'there',
  'it',
  'him',
]);

function extractCompanyName(input: string): string | null {
  const match = input.match(
    /\b(?:at|from|for|with)\s+([A-Z][A-Za-z0-9&-]+(?:[ \t]+[A-Z][A-Za-z0-9&-]+)?)(?=[.,!?;:\s]|$)/
  );
  if (!match?.[1]) return null;
  const candidate = match[1].trim().replace(/[.,!?;:]+$/, '');
  const firstWord = candidate.toLowerCase().split(/\s+/)[0];
  if (COMPANY_STOPWORDS.has(firstWord)) return null;
  return candidate;
}

function pickFresh(candidates: string[], history: readonly LanceMessage[]): string {
  const recentLance = new Set(
    history
      .filter((m) => m.role === 'lance')
      .slice(-6)
      .map((m) => m.text)
  );
  const fresh = candidates.find((c) => !recentLance.has(c));
  if (fresh) return fresh;
  // Fallback deterministically rotating past the very last reply
  const last = history.filter((m) => m.role === 'lance').at(-1)?.text;
  return candidates.find((c) => c !== last) ?? candidates[0];
}

function getSpecificTechReply(q: string): string | null {
  if (/\bredis\b/.test(q)) {
    return "Big fan of Redis in Lakshay's hands! ⚡ He used Redis cache-aside in Verb Studio (helping push single-project endpoint throughput up +191% and cutting SQL queries by 79.5% in controlled tests) and paired Redis with PostgreSQL in Bell2Bite (benchmarked at 1,287 req/s with 0.00% HTTP failures).";
  }
  if (/\b(spring|spring boot|jpa|hibernate)\b/.test(q)) {
    return "Spring Boot is one of Lakshay's core backend tools! ☕ In Verb Studio, he built Spring Boot REST APIs, JPA optimistic locking (@Version — 0 lost updates across 164 concurrent attempts), PostgreSQL persistence on AWS RDS, and Redis caching.";
  }
  if (/\bjava\b/.test(q) && !/javascript/.test(q)) {
    return "Yup — Java is one of Lakshay's primary languages! ☕ He uses it heavily for backend engineering (Spring Boot, Spring Data JPA, Hibernate in Verb Studio) and problem solving/DSA.";
  }
  if (/\b(playwright|e2e|end.to.end)\b/.test(q)) {
    return "Playwright? Oh yeah — during his Webcodder internship, Lakshay built end-to-end automated test suites hitting 45/45 passing test cases across auth, API integration, and role-based access scenarios. Clean green checkmarks only. ✅";
  }
  if (/\bk6\b|load test|benchmark/.test(q)) {
    return "Lakshay actually benchmarks his work instead of guessing! 📊 At Webcodder, he ran k6 load tests processing 11,378 requests at 94.3 req/s with zero failures. Verb Studio crossed 190k+ benchmark requests, and Bell2Bite hit 1,287 req/s over 64,485 requests with 0.00% HTTP failures.";
  }
  if (/\b(fastify|fastapi)\b/.test(q)) {
    return "Both Fastify AND FastAPI show up together in Bell2Bite! Fastify handles typed, low-overhead APIs alongside TypeScript contracts, while Python + FastAPI powers AI and demand-intelligence services — all backed by PostgreSQL, Redis, and transactional outbox processing. ⚙️";
  }
  if (/\bpython\b/.test(q)) {
    return "Python is right in his toolkit — he used Python with FastAPI inside Bell2Bite for backend intelligence endpoints and cross-module services, plus general scripting and problem solving. 🐍";
  }
  if (/\b(postgres|postgresql|sql|database|dbms)\b/.test(q)) {
    return "Solid SQL & PostgreSQL chops! He's HackerRank SQL (Intermediate) certified, modeled relational schemas + migrations in Verb Studio (AWS RDS), Bell2Bite (with transactional outbox + idempotency), and Webcodder's LMS (with Prisma). Plus tuned queries to cut Verb Studio's SQL calls per request by 79.5%! 🗄️";
  }
  if (/\b(aws|ec2|rds|gcp|cloud run|google cloud|docker|ci\/?cd|github actions)\b/.test(q)) {
    return "Cloud & CI/CD? Checked! ☁️ Verb Studio runs on AWS EC2 + AWS RDS with GitHub Actions pipelines. Bell2Bite ships as containerized services on Google Cloud Run with keyless Workload Identity Federation and Docker. And this very portfolio deploys automatically on Cloudflare with CI checks + LeetCode auto-sync!";
  }
  if (/\b(react|next\.?js|tailwind|vue|typescript|javascript|frontend)\b/.test(q)) {
    return "Across the frontend stack, Lakshay works with React (Verb Studio's Kanban board, this portfolio), Next.js + TypeScript (Bell2Bite web MVP & Webcodder LMS modules), Vue.js (Bell2Bite tooling), HTML, CSS, and Tailwind CSS. Clean UIs that actually talk to solid APIs. 🎨";
  }
  if (/\b(c\+\+|cpp)\b/.test(q)) {
    return "Yup, C++ is listed in his Languages alongside Java, Python, JavaScript, TypeScript, and SQL — great foundation for DSA and systems thinking. 💻";
  }
  if (/\b(prisma)\b/.test(q)) {
    return "He used Prisma with PostgreSQL, Next.js, and TypeScript during his Webcodder internship to build LMS modules covering authentication, workflows, and role-based authorization.";
  }
  return null;
}

export function replyAsLance(
  input: string,
  liveStats?: Pick<LeetCodeStats, 'solvedCount' | 'contestRating' | 'streakDays'>,
  history: readonly LanceMessage[] = []
): string {
  const raw = input.trim();
  const q = raw.toLowerCase();

  if (!q) {
    return "Say something about Lakshay! Ask about a project, a tech tool, his internship, or drop a referral vibe. 😄";
  }

  // Strip a leading "Lance," / "hey lance" so addressing Lance doesn't trigger the "who is Lance" rule
  const stripped = q.replace(/^(?:hey|hi|yo|ok|okay)?[\s,]*lance(?:\s+vance(?:\s+dance)?)?[\s,:-]*/i, '').trim();
  const text = stripped || q;

  const solved = liveStats?.solvedCount ?? 215;
  const roundedSolved = solved >= 100 ? `${Math.floor(solved / 100) * 100}+` : `${solved}+`;
  const rating = liveStats?.contestRating
    ? `${Math.floor(liveStats.contestRating).toLocaleString('en-US')}+`
    : '1,637+';
  const streak = liveStats?.streakDays ? `${liveStats.streakDays}+` : '100+';

  const company = extractCompanyName(raw);

  // 1. Confirmation: User says they are referring / interviewing / hiring him!
  if (
    /\b(i am|i'm|im|we are|we're|going to|gonna|want to|would like to|happy to|will)\s+(refer|referring|hire|hiring|interview|reach out|shortlist|recommend)\b/.test(
      text
    ) ||
    /\b(sending|sent|dropping)\s+(a\s+)?(referral|offer|interview)\b/.test(text) ||
    /\breferring him\b/.test(text)
  ) {
    const place = company ? ` at ${company}` : '';
    return pickFresh(
      [
        `WAIT — FOR REAL?! Best decision you'll make all quarter! 🙌${place ? ` ${company} is lucky.` : ''} Grab his Resume PDF right in the Hero, shoot a quick note via the Contact form below (goes straight to lakshayaneja2@gmail.com), or check github.com/LAKSHAYANEJA. Lance officially signs off on this referral! 🕺✅`,
        `Ohhh we love to hear it!${place} 🎉 Here's your fast-pass kit: email lakshayaneja2@gmail.com (or use the Contact form right here on the page), Resume PDF is in the Hero/Contact, and LinkedIn is linkedin.com/in/lakshayaneja4976. Thanks for giving good engineering a shot!`,
      ],
      history
    );
  }

  // 2. Greeting only (short message)
  if (/^(hi|hey|hello|yo|sup|hola|namaste|good (morning|afternoon|evening)|what's up|whats up)[!.\s]*$/.test(text)) {
    return pickFresh(
      [
        "Hey! Lance Vance Dance reporting for duty. 🕺 What do you want the scoop on — Verb Studio, Bell2Bite, his Webcodder internship, a specific tech skill, or a quick hiring pitch?",
        "Yo! Welcome to the Lakshay Aneja zone. 😎 Hit me with a question about his stack, projects, LeetCode rating, or tell me what company you're hiring for!",
      ],
      history
    );
  }

  // 3. Explicit question about Lance himself (NOT "Lance, should I refer him?")
  if (
    /^(who are you|what are you|what's your name|whats your name|tell me about yourself|about lance|introduce yourself)[?!.\s]*$/.test(
      q
    ) ||
    (!stripped && /\blance\b/.test(q))
  ) {
    return pickFresh(
      [
        "I'm Lance Vance Dance — Lakshay's portfolio sidekick with one mission: give you the real, funny-but-accurate breakdown of why Lakshay Aneja ships great software. Ask me about his work, not the weather! 😎",
        "Name's Lance Vance Dance. Part hype-man, part walking resume index, zero tolerance for off-topic trivia. What do you want to know about Lakshay?",
      ],
      history
    );
  }

  // 4. Company-specific recruiter / hiring intro ("I am a recruiter at Google...")
  if (
    /\b(recruiter|hiring manager|talent|sourcer|staff engineer|engineering manager|interviewer)\b/.test(
      text
    ) &&
    company
  ) {
    return pickFresh(
      [
        `${company}?! Okay, hold my mic! 🎤 ${company} would be getting a serious builder — Lakshay Aneja ships full-stack products (Java/Spring Boot, Python/FastAPI, Fastify, React, Next.js), tunes real SQL + Redis bottlenecks (+191% throughput on Verb Studio), writes Playwright & k6 tests, and already completed a Webcodder internship. JUST REFER THIS GUY to your ${company} team — he's too good. 🚀`,
        `Oh nice, someone from ${company}! Look, Lance thinks Lakshay Aneja would be a killer fit for a dev role at ${company}. Strong fundamentals (${rating} LeetCode, 8.55 CGPA), real shipped systems (Verb Studio on AWS, Bell2Bite on Cloud Run), and zero fluff. Want his quick summary, Verb Studio breakdown, or Contact info?`,
      ],
      history
    );
  }

  // 5. Direct question: "should I refer him?" / "worth hiring?"
  if (/\b(should i|would you|worth)\b.*\b(refer|hire|interview|shortlist)\b/.test(text)) {
    return pickFresh(
      [
        "Short answer: YES. Long answer: are you a recruiter? A developer? Any staff? JUST REFER THIS GUY! 😎 Why? He doesn't just make toy clones — he shipped optimistic locking & Redis caching in Verb Studio, co-built a 3-module platform (Bell2Bite) at 1,287 req/s, and hit 45/45 Playwright tests at Webcodder.",
        "100% yes — if your team likes people who actually measure performance, write tests, and own problems from schema to deploy. Want me to drop his Contact info or walk through a specific project first?",
      ],
      history
    );
  }

  // 6. Casual check-in: "how's Lakshay?" / "how is he?"
  if (/\bhow(?:'s| is)\s+(lakshay|he|the guy|ur boy|your boy|bro)\b/.test(text)) {
    return pickFresh(
      [
        `Doing awesome — probably tuning a SQL query, shipping a feature, or keeping that ${streak} day LeetCode streak alive! 🔥 Right now he's finishing his B.Tech ECE at CGC University (expected 2027, 8.55 CGPA) and building out full-stack projects. Anything specific you wanna check out about him?`,
        "Living the builder life! Coffee, clean APIs, and green CI pipelines. ☕ Want the rundown on his projects, skills, or internship experience?",
      ],
      history
    );
  }

  // 7. Crisp structured summary / TL;DR (distinct from narrative bio!)
  if (/\b(summary|tl;?dr|overview|resume|highlights|snapshot|bullet|quick)\b/.test(text) && !/\b(pdf|download|cv)\b/.test(text)) {
    return pickFresh(
      [
        `Quick Lakshay Aneja cheat sheet:\n• Role & School: B.Tech ECE @ CGC University (2023–2027, 8.55/10 CGPA)\n• Experience: Full Stack Development Intern @ Webcodder (July–Nov 2026) — 45/45 Playwright tests, k6 94.3 req/s\n• Flagship Projects: Verb Studio (Spring Boot + Redis + AWS) & Bell2Bite (Fastify + FastAPI + Cloud Run)\n• DSA: LeetCode ${rating} (${roundedSolved} solved), HackerRank SQL (Intermediate)\nAsk about any bullet for the deep dive! ⚡`,
        `Here's the 10-second pitch:\n1) Backend + full-stack builder (Java/Spring Boot, Python/FastAPI, Fastify, React/Next.js).\n2) Proven testing & benchmarking (Playwright, k6, +191% Verb Studio throughput, 1,287 req/s Bell2Bite).\n3) Ready to ship with real team workflow reps (Jira, PR reviews, CI/CD).\nWant to peek at his GitHub or message him directly?`,
      ],
      history
    );
  }

  // 8. Specific technology lookup ("does he know Redis?", "Spring Boot?", "Playwright?")
  const specificTech = getSpecificTechReply(text);
  if (specificTech) return specificTech;

  // 9. Experience / Webcodder / Internship (checked BEFORE projects so "internship" never hits "ship")
  if (/(webcodder|webcoded|\bintern\b|internship|experience|company|lms|jira|work history|worked)/.test(text)) {
    return pickFresh(
      [
        "Lakshay previously worked as a Full Stack Development Intern at Webcodder (Sector 34, Chandigarh, July–Nov 2026). He built LMS modules with Next.js, TypeScript, PostgreSQL & Prisma, nailed 45/45 passing Playwright E2E tests, load-tested 11,378 requests at 94.3 req/s (0 failures) in k6, and worked via Jira, GitHub PRs, and code reviews. Real team reps! ✅",
        "At Webcodder (July–Nov 2026), he wasn't just watching tutorials — he shipped auth, RBAC, and LMS workflows in Next.js/Prisma/PostgreSQL, wrote end-to-end Playwright coverage, and ran k6 load tests. That internship is wrapped now, and the habits stuck.",
      ],
      history
    );
  }

  // 10. Verb Studio
  if (/(verb|kanban|optimistic|locking|sprint board)/.test(text)) {
    return pickFresh(
      [
        "Verb Studio is pure backend craftsmanship 💪 — a collaborative sprint & task platform (React + Spring Boot + PostgreSQL + Redis on AWS EC2/RDS). Controlled tests showed +191% single-project endpoint throughput, −79.5% SQL queries per request, 0 lost updates across 164 concurrent attempts via JPA optimistic locking, and 190k+ benchmark requests. Go drag a card on its board above!",
        "Think of Verb Studio as Lakshay's answer to 'what if a Kanban board actually respected concurrency?' Built with Spring Boot REST APIs, @Version optimistic locking, Redis cache-aside, and GitHub Actions deploying to AWS EC2 + RDS. Live at verbstudio.vercel.app!",
      ],
      history
    );
  }

  // 11. Bell2Bite / Afterclass / CraveGraph
  if (/(bell2bite|afterclass|cravegraph|campus food|outbox|idempotenc)/.test(text)) {
    return pickFresh(
      [
        "Bell2Bite is a connected 3-module campus food ecosystem built from real student research (55.6% queue friction, 48.9% tight class breaks, 42.2% affordability): Bell2Bite (schedule-aware discovery), Afterclass (Open Tables social dining), and CraveGraph (consent-first demand insights). Powered by Fastify + FastAPI + PostgreSQL + Redis on Google Cloud Run — 1,287 req/s, 0.00% failures over 64,485 requests! 🍽️",
        "One cool detail about Bell2Bite: Lakshay clearly separates what's already live (the web MVP + backend APIs + transactional outbox & consent layer) from future direction (native Android/iOS). Honest engineering, zero vaporware. Check its Case Study or Demo Video above!",
      ],
      history
    );
  }

  // 12. Projects general
  if (/(\bprojects?\b|\bbuild\b|\bbuilt\b|\bportfolio\b|\bapps?\b|what did he make|\bship(ped|ping)?\b)/.test(text)) {
    return pickFresh(
      [
        "Two flagship builds right on this page: (01) Verb Studio — Java/Spring Boot + React + Redis + AWS sprint board built for concurrency safety, and (02) Bell2Bite — a connected campus food ecosystem on Fastify + FastAPI + Google Cloud Run. Ask me about either one for the numbers! 🔥",
        "Quality over quantity — Lakshay showcases two real, deployed products: Verb Studio (try dragging cards on its Kanban board!) and Bell2Bite (complete with primary campus research & a YouTube walkthrough). Which one do you want the breakdown on?",
      ],
      history
    );
  }

  // 13. General Skills / Tech stack
  if (/(skills?|stack|tech|languages?|backend|frontend|full.?stack|tools?|frameworks?)/.test(text)) {
    return pickFresh(
      [
        "Full toolkit right here: Languages (Java, Python, C++, JavaScript, TypeScript, SQL) · Frontend (React, Next.js, Vue.js, Tailwind CSS) · Backend (Spring Boot, Fastify, FastAPI, JPA/Hibernate, REST APIs) · Data & Cloud (PostgreSQL, Redis, MySQL, MongoDB, AWS EC2/RDS, Google Cloud Run, Docker) · Testing (Playwright, k6, JUnit). Ask about any single tool and I'll tell you where he used it! 🛠️",
        "Short version: he moves comfortably from database indexing & concurrency locks up to clean React/Next.js interfaces — and backs it up with Playwright, k6, and GitHub Actions. Got a specific tech your team uses? Ask me!",
      ],
      history
    );
  }

  // 14. LeetCode / DSA / Certifications / SIH
  if (/(leetcode|dsa|rating|streak|codechef|neetcode|hackerrank|certif|sih|hackathon|achievement|problem)/.test(text)) {
    return pickFresh(
      [
        `Grind stays loud! 🧠 LeetCode: ${rating} contest rating, ${roundedSolved} problems solved (${streak} day streak) — auto-synced via GitHub Actions! Plus 300+ DSA problems across CodeChef & NeetCode, HackerRank SQL (Intermediate) certified, and nominated in Smart India Hackathon 2025 & 2026 internal rounds.`,
        `Numbers don't lie: ${rating} LeetCode rating, ${roundedSolved} solved, ${streak} day streak — and this portfolio even updates itself automatically when he hits a new milestone! Also 300+ total DSA problems and SIH 2025/2026 internal round nominations.`,
      ],
      history
    );
  }

  // 15. Education / College / CGPA
  if (/(education|college|university|degree|cgc|mohali|b\.?tech|ece|cgpa|gpa|graduat|study|student|school)/.test(text)) {
    return pickFresh(
      [
        "B.Tech in Electronics & Communication Engineering at CGC University, Mohali (2023 – 2027, expected), holding a crisp 8.55 / 10 CGPA while shipping production-style software and finishing a full-stack internship. 🎓",
        "Currently in his B.Tech ECE program at CGC University, Mohali (expected 2027) with an 8.55 / 10 CGPA — definitely not waiting until graduation to build real things.",
      ],
      history
    );
  }

  // 16. Contact / Email / Resume / GitHub / LinkedIn / Location
  if (/(contact|email|mail|reach|talk|connect|github|linkedin|resume|cv|pdf|location|where|chandigarh|india|dm|message)/.test(text)) {
    return pickFresh(
      [
        "Super easy: scroll to the Contact section and send a message directly (no leaving the page!). Or hit lakshayaneja2@gmail.com, grab his Resume PDF in the Hero, explore github.com/LAKSHAYANEJA, or connect at linkedin.com/in/lakshayaneja4976. Based in Chandigarh, India. 📬",
        "Best direct line: lakshayaneja2@gmail.com — or use the Contact form right at the bottom so it hits his inbox in one click. Links to GitHub, LinkedIn, and his Resume PDF are all right in the Hero and Contact band!",
      ],
      history
    );
  }

  // 17. General "tell me about Lakshay" / "hire" / "recruiter" (varied!)
  if (
    /(\bhire\b|\brecruit|\brefer\b|\bcandidate\b|\brole\b|\bjob\b|\bposition\b|\binterview\b|\bfit\b|good enough|why should|why him|\bstrength|\bbest\b|\bpitch\b|about (?:him|lakshay)|who is lakshay|tell me about|\blakshay\b|\bhis\b|\bhim\b|\bhe\b)/.test(
      text
    )
  ) {
    return pickFresh(
      [
        "Lance thinks Lakshay Aneja would be a perfect candidate for a development role at your company. Are you a recruiter? Are you a developer? You belong to any staff? JUST REFER THIS GUY — he's too good. 🚀😎 Ask me about his Verb Studio benchmarks, Bell2Bite architecture, or Webcodder internship to see the receipts!",
        "Lakshay is an early-career Software Engineer based in Chandigarh, India who genuinely loves shipping reliable software — from Spring Boot & Redis concurrency to Fastify/FastAPI APIs and tested Next.js apps. Want a specific angle? Ask about his projects, tech stack, internship, or quick summary!",
        `He's the rare student engineer who treats reliability like a habit: ${rating} LeetCode rating, 45/45 Playwright tests at Webcodder, optimistic locking & Redis tuning in Verb Studio, and a 3-module ecosystem in Bell2Bite. Seriously — pick any topic and I'll give you the receipts!`,
      ],
      history
    );
  }

  // 18. Friendly thanks / reactions
  if (/(thanks|thank you|cool|nice|awesome|great|funny|lol|haha|good bot|love|respect|amazing|fire|sick)/.test(text)) {
    return pickFresh(
      [
        "Appreciate the love! 🙌 Whenever you're ready, scroll down to Contact and drop Lakshay a note — or ask me anything else about his work.",
        "Lance takes a polite bow. 🕺 Seriously though, go check out Verb Studio's drag-and-drop board or ask me about any tech on his stack!",
      ],
      history
    );
  }

  // 19. Smart off-topic deflection (rotated!)
  return pickFresh(
    [
      "Whoa there — I'm strictly a Lakshay-only specialist! 🙅‍♂️ No weather, no homework, no random trivia. Ask me about Lakshay's projects (Verb Studio, Bell2Bite), his Webcodder internship, tech stack, LeetCode stats, or why your company should refer him.",
      "Nice try, pal! My contract covers one human only: Lakshay Aneja. 😎 Ask me about his code, skills, CGPA, or projects and I'll deliver gold.",
      "Error 404: Lance's interest in non-Lakshay topics not found. 😂 Hit me with a question about Verb Studio, Bell2Bite, Webcodder, or a specific tech like Redis or Spring Boot!",
    ],
    history
  );
}
