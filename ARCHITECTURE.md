# Architecture

AuditWise is built as a simple Next.js App Router project with Supabase-backed report storage.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase

## Main Files

- `app/page.tsx`
  Main AI spend audit form and report generation action.

- `lib/audit.ts`
  Core audit engine that calculates totals and recommendations.

- `lib/supabase.ts`
  Shared Supabase client using environment variables.

- `app/results/page.tsx`
  Local report view based on current saved browser state.

- `app/audit/[id]/page.tsx`
  Shareable report route that loads a saved audit from Supabase.

- `app/api/audit-summary/route.ts`
  Summary generation endpoint with OpenAI support and fallback template logic.

## Routing

- `/`
  Audit form

- `/results`
  Local result flow

- `/audit/[id]`
  Shareable saved report URL

## Recommendation Engine

The engine is intentionally rule-based:

- enterprise/business overkill
- team downgrade
- high spend per seat
- duplicate writing/research tools
- duplicate coding tools
- large spend warning

This keeps the logic readable and debuggable.

## Why Controlled Dropdowns

Tool plans are dropdown-based so the engine receives stable inputs like `Team`, `Business`, and `Enterprise`. This avoids bugs caused by free text plan names.
