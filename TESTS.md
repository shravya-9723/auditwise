# Tests

## Enterprise Downgrade

Input:

- ChatGPT
- Enterprise
- 1 seat
- $300/month

Expected:

- downgrade recommendation
- positive savings

## Team Downgrade

Input:

- Claude
- Team
- 2 seats
- moderate spend

Expected:

- recommend lower individual/pro tier

## Duplicate Writing / Research Tools

Input:

- ChatGPT
- Claude

Expected:

- overlap recommendation

## Duplicate Coding Tools

Input:

- Cursor
- GitHub Copilot

Expected:

- redundancy recommendation

## Healthy Stack

Input:

- reasonable plans
- reasonable seat counts

Expected:

- few or no recommendations

## Report Persistence

Flow:

- generate audit
- insert into Supabase
- redirect to `/audit/[id]`

Expected:

- report loads correctly by URL
