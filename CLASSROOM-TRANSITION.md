# Classroom retirement · publication plan

## Decision and scope

The historical data is retained in the verified local backup. No materials, versions, notes, accounts, or invitations will be migrated. The current ProfiProfit **Hybrid Cars** material with 11 exercises, its ID, versions, and related data are outside this release. The old Supabase project remains paused.

This PR replaces the public Classroom entry and Pages fallback with a static redirect. The custom hostname, HTTPS, CNAME, and Pages source stay in place. Old bundles remain in the repository to support rollback.

| Old Classroom URL | Result |
| --- | --- |
| Root or `/index.html` | Opens the ProfiProfit home page |
| `?section=dashboard`, `?section=students`, `?section=materials` | Opens the corresponding ProfiProfit section |
| Direct `/dashboard`, `/students`, `/materials`, `/settings` | Opens the corresponding ProfiProfit section. `/calendar` opens the dashboard |
| Invitations, sign-in or recovery callbacks, old session IDs, unknown parameters or paths | Shows a fixed link to ProfiProfit and asks the user to request a current link. Source query and fragment values are never forwarded |
| Page opened inside an iframe | Shows a button that opens ProfiProfit in a separate tab |

GitHub Pages serves static HTML, so the automatic navigation is browser-side. The fallback HTML also works on Pages responses with HTTP 404. A fixed link remains available when JavaScript is disabled.

## Release sequence

1. After approval, merge this PR into `classroom-web/main`. Wait for GitHub Pages to succeed. Verify HTTPS, the root and all listed teacher routes on desktop and a narrow viewport. Use synthetic values to test callback and invitation handling. Check that the old entry no longer loads the Classroom bundle and that address values are never sent to ProfiProfit. Spot-check the existing 11-exercise material in view mode without saving.
2. After redirect verification and separate approval, merge the widget cleanup PR in `tutor-finance`. Wait for its Pages publication. Verify that the removed paths no longer serve the legacy widget, that the main shell and Classroom assets still load, and that the existing material still shows 11 exercises. Existing Telegram and student-cabinet links on the apex domain continue through ProfiProfit.
3. Once stable, review open PRs, issues, and publish integrations in the private source repository `my-english-classroom`. Confirm that neither the redirect host nor ProfiProfit builds from that repository. Archive that source repository only after approval. Keep `classroom-web` available for the redirect and for rollback. Review formal archival of the redirect repository separately, after confirming durable hosting, the custom-domain binding and a workable rollback. Do not unpublish Pages or remove the CNAME. [GitHub repository archival](https://docs.github.com/en/repositories/archiving-a-github-repository/archiving-repositories) · [GitHub Pages custom domains](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages)

## Rollback

If the redirect fails, revert this PR and wait for Pages to publish. The last standalone HTML is available at commit `26f01ad4fa8e964d0b26b7c961b00ee7262e70c1`. Reverting the redirect only restores the old static shell. It leaves the paused Supabase and DNS untouched. If the widget cleanup has already shipped and its files are needed, revert that PR before reverting the redirect.

Local checks: `node --test tests/classroom-transition.test.cjs`. No release action or credential change is part of the draft.
