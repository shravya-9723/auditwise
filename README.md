# AuditWise

AuditWise is a lightweight SaaS MVP for auditing AI software spend across startup teams. Users can enter their current AI tools, plans, seat counts, and monthly spend, then generate a structured audit report with recommendations and estimated savings.
---
## Live Demo

🔗 https://auditwise-k1lftv4wa-shravyas-projects-2786a280.vercel.app/
---

## Author

- Shravya Palegarthuli
- `shravya-9723`

## Core Features

- AI tool audit form for ChatGPT, Claude, Cursor, Gemini, and GitHub Copilot
- Dynamic spend calculations
- Rule-based recommendation engine
- Supabase persistence to the `audits` table
- Shareable report URLs at `/audit/[id]`
- AI audit summary with a template fallback when no OpenAI key is available

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase

## Project Structure

- `app/page.tsx`: main audit form
- `app/results/page.tsx`: local results page
- `app/audit/[id]/page.tsx`: shareable saved audit report
- `app/api/audit-summary/route.ts`: summary generation endpoint
- `lib/audit.ts`: audit engine and recommendation rules
- `lib/audit-report.ts`: saved audit types and fallback summary helper
- `lib/supabase.ts`: Supabase client

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Add environment variables in `.env`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
OPENAI_API_KEY=optional_for_ai_summary
```

3. Start the app:

```bash
npm run dev
```

4. Open:

```txt
http://localhost:3000
```

## Notes

- The audit engine is intentionally rule-based for readability and predictable behavior.
- The app does not include authentication or team dashboards in this MVP.
- If Supabase insert succeeds, users are redirected to a shareable report URL.

## Verification

- `npm run lint`
- `npm run build`
