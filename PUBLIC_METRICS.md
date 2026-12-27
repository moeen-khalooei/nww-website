# Public weekly summary

The site displays the archived December 12–18, 2026 national report until an approved public endpoint is configured. The separate simulator always uses fictional data.

## Connecting an aggregate service

Add a meta element named `nww-public-weekly` with the absolute HTTPS endpoint as its content to the head of each localized entry page and the root page. The endpoint must allow the website origin via CORS. Requests omit credentials, bypass caches and reject redirects. Do not include credentials in the URL. Never expose a bot token, chat data or operational database to this site.

Serve only these fields as a JSON object. This is a synthetic example.

```json
{"version":1,"start":"2026-12-12","end":"2026-12-18","updated":"2026-12-18T16:30:00Z","partial":false,"continuity":75.5,"comparable":40,"groups":42,"messages":6000,"readings":3200}
```

Use seven consecutive calendar dates for the reporting window and an ISO UTC publication time. Compute continuity on the server as 100 times the number of eligible membership-days with a valid direct or delegated report divided by all eligible membership-days in comparable groups. Count each membership-day once. Exclude groups without a verified denominator. If there is no denominator, return an unavailable response. Messages count non-bot messages. Readings count extracted numeric chlorine entries. Mark incomplete source coverage with partial. Suppress data that lacks approval before it leaves the operational environment.

The dashboard polls every 30 seconds while visible. After 90 seconds it labels the snapshot delayed. On timeout, invalid fields, a regressing timestamp or service failure, the site identifies the archived figures and restores their source link. The simulator never populates the national report.

## National live aggregate bridge (v1)

The independent evidence panel reads `assets/data/live-metrics-config.json` and polls the approved public endpoint every 60 seconds while visible. The operational Windows publisher is scheduled every five minutes; this schedule depends on the Windows user session and valid Cloudflare authorization. No credentials are required by the site.

The endpoint returns a national aggregate only: `version`, `updated` (UTC publication time), `messages` (`count`, `start`, `end`), and `report` (`start`, `end`, `groups`, `companies`). Message counts are stored non-bot messages. Group counts refer to rows of the latest stored weekly ranking, not verified comparable groups. Company counts refer to distinct identified company labels in that ranking. The optional `weekly` object may be supplied only from an approved national report for the same period. Without it, continuity is unavailable in the live panel; the historical evidence remains separately dated. No new chlorine or location totals are published in this pilot.

The panel retains the last valid response in the current browser session on failure, with a connection warning, and marks data delayed after 15 minutes. A successful snapshot is not proof of ongoing task execution or water safety. The public API is configured for the GitHub Pages origin. The operational database and all credentials remain outside this repository.

## V0.9 current-week continuity and Kurdistan data contract

The public KPI is **reporting continuity (تداوم عملکرد)** only. It counts the union of direct and valid delegated person-days, with each eligible membership-day counted once. Current-week values run from Saturday through the current Tehran calendar day, including the incomplete current day. The estimate uses the last verified cached census and administrator roster; it excludes unverifiable groups and is provisional, not a replacement for the official weekly report.

The existing GET endpoint `https://nww-public-metrics.khalooei-nww.workers.dev/v1/metrics` additionally returns `current` and `regions.kurdistan` after the Windows V0.9 upgrade. No separate Worker route is required. `current` includes `start`, `end`, `elapsed`, `groups`, `comparable`, `expected_person_days`, `overall_person_days`, `overall` (percentage or null if denominator unavailable), `method: "cached_verified_census"`, and `provisional: true`. `regions.kurdistan` has the same aggregate fields plus `messages` and `districts`; district rows provide only district name, message count, coverage, numerator, denominator and overall rate. The ten district labels are a fixed approved pilot scope; no identities or chat IDs are published. Missing rates are null, not zero. Regional totals reconcile to the district rows. The future live Kurdistan demo should use this object, label it as actual provisional reporting data, and remain separate from synthetic simulations. The endpoint continues to serve the existing aggregate schema if the publisher has not yet been upgraded.

## V1.0 latest active roster estimate

The current-week `method` can be `latest_active_roster` in addition to the older `cached_verified_census`. For V1.0 the denominator uses the latest locally recorded active human membership minus recorded active administrators, applied to each elapsed day. Direct messages and valid delegated credits count once per eligible person-day; departures and unmatched beneficiaries do not invalidate the whole group or add credit. Groups without human reception history or a nonempty recorded eligible roster remain unavailable, not zero. Changes to the current roster can revise earlier days of the open week; this is a provisional reporting metric, not a reconstructed historical membership census. The publisher writes the validated aggregate to the existing Cloudflare KV namespace using the authorized management CLI. The website accepts both methods during upgrade and labels national and regional coverage explicitly. No Worker redeployment is required for GET. The Kurdistan live display uses only the approved ten district aggregates and remains separate from the synthetic simulator.

## Live client freshness and recovery

The client polls the approved Cloudflare endpoint once per minute while visible and retries failures with capped backoff. It displays the actual publisher timestamp in Tehran time, relative data age, and connectivity status independently. A response older than the currently accepted snapshot is rejected. The last valid API response is cached in browser storage when permitted. `assets/data/live-metrics-fallback.json` is a dated, user-confirmed aggregate snapshot, not an automatically refreshed mirror; it is used only when newer valid data is unavailable and is never labelled live. After 15 minutes without a fresh publication the display marks the data delayed. HTTP, network/CORS, timeout and schema/clock errors are separately surfaced. The site does not access the operational SQLite database directly.
