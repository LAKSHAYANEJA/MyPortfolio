# Lakshay Aneja — Personal Portfolio

Frontend-only static personal portfolio built with **React**, **Vite**, **TypeScript**, **Tailwind CSS**, **Lucide React**, and subtle **Framer Motion** interactions. No backend, database, auth, or paid APIs.

## Local Development

```bash
npm install
npm run dev
```

## Production Build & Tests

```bash
npm test
npm run typecheck
npm run build
npm run preview
```

Output directory: `dist/`

## Live LeetCode Stats (Zero Rebuild / Zero Downtime)

The portfolio always renders verified static baseline stats from `src/data/leetcode-stats.json` immediately — no loading flash and never breaks if LeetCode is unavailable.

To enable automatic edge-cached live updates:
1. Deploy the free Cloudflare Worker in `workers/leetcode-stats/`:
   ```bash
   cd workers/leetcode-stats
   npx wrangler deploy
   ```
2. Set `VITE_LEETCODE_STATS_URL` in Cloudflare Pages → Settings → Environment Variables to your Worker URL.
3. Solved counts auto-format to the latest hundred (`200+`, `300+`, `400+`) and contest ratings update automatically once cached at the edge.

## Traffic, Referrers & Event Tracking

See `.env.example` for optional analytics configuration (all cookie-free and no-op when omitted):
- **Cloudflare Web Analytics**: Enable directly in Cloudflare Pages (or set `VITE_CF_ANALYTICS_TOKEN`).
- **Umami Cloud Free**: Set `VITE_UMAMI_WEBSITE_ID` for granular UTM attribution and outbound event tracking (`resume_download`, `project_link_click`, `case_study_open`, `email_click`, `email_copy`, `external_link_click`).

Recommended UTM links to share everywhere you post your portfolio:
- LinkedIn: `?utm_source=linkedin&utm_medium=profile`
- GitHub: `?utm_source=github&utm_medium=profile`
- Resume PDF: `?utm_source=resume&utm_medium=pdf`
- Job applications: `?utm_source=application&utm_campaign=company-name`

## Contact Form (Direct Inbox Delivery)

The **Get in Touch** section includes a validated, spam-protected message form (Name, Email, Subject, Message):
- **With no key set (default)**: Honestly prepares a pre-filled `mailto:` draft in the visitor's email app — never fakes a successful send.
- **With direct email enabled (free, zero backend)**: Set either `VITE_WEB3FORMS_ACCESS_KEY` (via [Web3Forms](https://web3forms.com)) or `VITE_CONTACT_FORM_ENDPOINT` (e.g., [Formspree](https://formspree.io)) in Cloudflare Pages environment variables, and messages arrive straight at `lakshayaneja2@gmail.com` with the sender's email as `Reply-To`.

## Replacing Assets

- **Resume PDF**: Replace `public/resume.pdf` (pre-populated from `docs/Lakshay_Aneja_Resume.pdf`).
- **Verb Studio screenshot**: Drop your image into `public/images/verb-studio.png` and uncomment `image: '/images/verb-studio.png'` in `src/data/projects.ts`.
- **Bell2Bite screenshot**: Drop your image into `public/images/bell2bite.png` and uncomment `image: '/images/bell2bite.png'` in `src/data/projects.ts`.
- **Profile photograph (optional)**: Place in `public/images/profile.jpg` when ready.

## Deployment (Cloudflare Pages Free)

### 1. Push to GitHub

```powershell
git init -b main
git add .
git commit -m "feat: initial portfolio release"
git remote add origin https://github.com/LAKSHAYANEJA/<your-repo-name>.git
git push -u origin main
```

### 2. Connect Cloudflare Pages

1. Open the Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select your GitHub repository (`main` branch).
3. Configure build settings:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. Optional Environment Variables (all free, zero backend — see `.env.example`):
   - `VITE_WEB3FORMS_ACCESS_KEY` or `VITE_CONTACT_FORM_ENDPOINT` (enables direct inbox delivery)
   - `VITE_UMAMI_WEBSITE_ID` (enables UTM + outbound event analytics)
   - `VITE_LEETCODE_STATS_URL` (optional edge-cached live LeetCode Worker)
5. Deploy. `wrangler.jsonc` handles SPA routing (`not_found_handling: "single-page-application"`) and `public/_headers` sets security/caching headers automatically. (No `_redirects` file is needed.)

### 3. GitHub Actions Workflows (Already Included)

- **CI (`.github/workflows/ci.yml`)**: Runs `npm test`, `npm run typecheck`, `npm run build`, and checks required `dist/` assets on every push and pull request to `main`.
- **Sync LeetCode Stats (`.github/workflows/leetcode-sync.yml`)**: Checks LeetCode every 6 hours (and supports manual **Run workflow** right after a contest). Commits **only** `src/data/leetcode-stats.json` when solved count, rating, or streak changes — triggering an atomic, zero-downtime Cloudflare Pages deployment.

To let the sync workflow push commits to `main`:
In GitHub → **Settings → Actions → General → Workflow permissions**, enable **Read and write permissions**.

Portable to AWS Amplify Hosting with the exact same build command (`npm run build`) and output directory (`dist`).
