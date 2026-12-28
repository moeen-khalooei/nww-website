# Public reporting metrics

The site reads aggregate reporting activity from the [public metrics service](https://nww-public-metrics.khalooei-nww.workers.dev/v1/metrics). The home page and national evidence view in each language share the same publication as the Kurdistan dashboard. The dashboard uses only the ten approved Kurdistan districts. National totals never substitute for regional values.

A message, a recorded membership-day or a number extracted from a message cannot establish drinking-water quality. Evaluation requires the applicable field and laboratory checks.

## Publication and recovery

The operational publisher runs outside this site. Its five-minute schedule depends on the Windows user session and authorized Cloudflare access. It publishes a validated summary to Cloudflare KV. Keep credentials, the database, spreadsheets, message text, account and chat identifiers, and all other private data out of the public endpoint and repository.

The browser uses `assets/data/live-metrics-config.json` and a fixed HTTPS endpoint. Requests omit credentials, bypass caches and reject redirects. The service permits the GitHub Pages origin through CORS. A local preview can therefore display saved data even when the public site is connected.

The client polls once per minute while the page is visible. It retries failures with a bounded delay, resumes on visibility or connectivity changes and rechecks data age every 30 seconds. The publisher timestamp is displayed in Tehran time. The interface distinguishes three sources.

- A successful API response can still be delayed. The client flags publications older than 15 minutes or whose current reporting window ends before today in Tehran.
- Browser storage retains only allowed fields from a validated summary when storage is available.
- `assets/data/live-metrics-fallback.json` is the latest successfully validated public mirror. It is never identified as a live connection. When the Worker is unreachable or delayed, the client tries the same-origin mirror and the public GitHub raw mirror; only a non-regressing, valid publication may replace data already displayed.

A response with an earlier publication time cannot replace newer data. If a new national summary lacks a valid regional breakdown, the dashboard retains the last valid regional values for the session with their original time and a warning. Without a regional summary the current view stays unavailable.

## Scheduled public mirror

The workflow [Mirror public metrics and publish website](.github/workflows/mirror-public-metrics.yml) runs at minutes 07, 22, 37 and 52 UTC and can also be started manually. GitHub schedules are best-effort, not a real-time SLA.

The script `scripts/mirror_metrics.py` fetches the approved public endpoint only, validates the national and ten-district aggregate schema and arithmetic, strips all non-allowlisted fields, rejects future or excessively old publications, and atomically updates the fallback only when the upstream publication time advances. Each newly mirrored publication is independently stored under `assets/data/metrics-history/YYYY-MM-DD/` (UTC dates). The archive represents successful mirror samples, not every five-minute publisher cycle; it is not a reconstruction of past data or an operational backup.

The workflow commits the mirror and historical sample before building the public website. It explicitly uploads the website artifact and deploys to Pages because pushes using GITHUB_TOKEN do not trigger a branch-source Pages build. The growing historical directory is intentionally excluded from the Pages artifact; it remains available in the public repository. All language editions share one mirror. No bot process, database, Cloudflare credentials or Windows schedule is changed.

For a conflict-free long-term deployment, use Settings > Pages > Build and deployment > Source > GitHub Actions if the repository is still configured for branch publishing. If automatic and custom deployments collide, do not overwrite or cancel an unknown deployment; allow the next scheduled run or manually rerun the workflow after the in-progress deployment completes. A successful mirror job alone does not establish that the Pages deployment succeeded. Verify the deploy job and the timestamp displayed on the public page.

## Feed version 1

| Field | Meaning |
| --- | --- |
| `updated` | UTC publication timestamp. |
| `messages` | Cumulative non-bot message count and its own inclusive start and end dates. |
| `report` | Most recent stored weekly ranking, covering seven days. Groups count ranking rows. Companies count distinct identified utility labels. |
| `current` | Provisional national reporting continuity from Saturday through the latest reporting day in Tehran, including the incomplete day. |
| `regions.kurdistan` | The same period and estimation method, plus the regional message count and ten district rows. |

The provisional window includes `start`, `end`, `elapsed`, `method`, `provisional`, `groups`, `comparable`, `expected_person_days`, `overall_person_days` and `overall`. The two accepted methods are `cached_verified_census` and `latest_active_roster`. The latter uses the latest recorded active human memberships excluding active administrators for each elapsed day. Roster changes can revise earlier values in the open week.

Reporting continuity (تداوم عملکرد) is 100 times credited membership-days divided by expected membership-days for comparable groups. Direct activity and valid delegated credits count once for each eligible group membership on each calendar day. A membership is specific to a group, so totals can include the same person in different groups. A group without a usable denominator has an unavailable rate (`null`). Aggregate rates use the summed counts.

Each district row carries its approved name, group and comparable counts, expected and credited membership-days, overall percentage and message count. The client checks the ten names for uniqueness, validates each rate and reconciles totals before displaying the regional view.

The dashboard listens for `nww:kurdistan` on `window` before the shared script loads. Its detail contains only `region`, `updated`, `connected`, `stale`, `error` and `source`. A `nww:refresh` event requests a refresh through the same client. No additional API route is required.

## Dated Kurdistan comparison

`assets/data/kurdistan.json` contains a separately reviewed, closed-week report for 19–25 December 2026 and a 12–18 December comparison reconstructed from the operational archive. Both weeks use the same eligible membership list dated 26 December. The comparison therefore isolates changes for that roster and does not reconstruct membership changes over time.

- Weekly participation is the share of eligible memberships with at least one credited day in the week. This figure cannot be inferred from the current feed's summed membership-days.
- Full-week activity counts memberships with a credit on all seven days. Daily totals give credits by day. The 18:00 and 21:00 views are reconstructed from timestamps in Tehran time.
- Message counts cover human messages in each group. Numeric readings and joint monitoring entries come from the closed-week report.
- The current week's aggregate feed cannot refresh these two historical series. To replace them, reconcile a fresh closed-week report with the private archive and publish only its approved aggregate fields.

## Languages

All three editions use the same national and regional feed, the same validated district keys and the same archived totals. The Persian view uses the Solar Hijri calendar. English and Arabic use the Gregorian calendar. Publication times and daily cut-offs use Tehran time.
