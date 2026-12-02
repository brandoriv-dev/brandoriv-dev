# Remove the Ledger proxy and Moss catalog routes from the shared Worker

- Status: planned
- Verified: not checked
- Checked: source only, locally: Worker type check, build, route smoke against wrangler dev (`/` 200, `/mcp*` 410, `/harness`, `/ledger`, `/moss`, `/moss/` and `/moss/vendor.json` 404), changes lint.
- Not checked: production deployment, live route readback of the zone `brandoriv.dev`, and the deployed Worker version. BrandoRiv's deploy job verifies the deployment after merge; whoever holds the Cloudflare token reads back the zone routes.
- When (UTC): 2026-12-02
- Actor: Sudo (GrokBot-Dev) for Brandon Rivera
- Target: Cloudflare account 3d873c2936146d4f557d0c2b469f69ac, Worker brandoriv-dev, zone brandoriv.dev routes brandoriv.dev/ledger* and brandoriv.dev/moss*, Worker var LEDGER_ORIGIN, assets run_worker_first entries /ledger, /ledger/*, /moss, /moss/*
- Previous: source main 7d58a95e231daf833391c08d99ea55f88f7944a1; live Worker version unrecorded
- Deployed: none
- Operation: legacy-deletion-2026-12-02

## Intent

Brandon decided to delete the legacy Moss and Ledger projects, including their Azure
resource groups `rg-moss` and `rg-ledger`. This Worker is their last runtime
consumer: `/ledger*` proxies to `func-ledger-56d29fa3500e.azurewebsites.net`
(`LEDGER_ORIGIN`), `/moss*` serves a vendored catalog, and the build and the CI job
`Moss release consistency` read `func-moss-7b5a92e0b4c1.azurewebsites.net/api/version`.
Deleting the Azure resources first would break the build and the deploy job.

This source change:

- removes the `brandoriv.dev/ledger*` and `brandoriv.dev/moss*` routes, the
  `LEDGER_ORIGIN` var and the `/ledger` and `/moss` `run_worker_first` entries;
- removes the Ledger and Moss branches from `mcp/worker.ts`, so both paths fall
  through to static assets and answer a plain 404 (no tombstone, by decision);
- keeps the `brandoriv.dev/mcp*` route and the hard-coded 410 tombstone unchanged;
- deletes `public/moss/**`, the three root compatibility shims (`public/app.js`,
  `public/styles.css`, `public/charts.css`, referenced only by the Moss test),
  the Ledger proxy `mcp/harness.ts` and its test, the Moss scripts, the Moss browser
  test and `playwright.mcp.config.mjs`;
- removes `moss:*` and `harness:test` scripts and the `moss:live` step from `build`;
- removes the CI jobs `moss` (`Moss release consistency`) and `browser`
  (`Dashboard and Moss browser checks`) and drops them from `deploy.needs`.

The two removed job names are required status checks in the `main` ruleset (id
24043248). The ruleset must drop them before this PR merges, otherwise the PR can
never satisfy them. `Policy and dashboard checks` and `MCP smoke test` keep their
names.

## Outcome

Pending merge and the normal passing-main deployment by BrandoRiv. Afterwards record
the deployment id and the zone route list. If the `/ledger*` and `/moss*` zone routes
remain after `wrangler deploy`, they are harmless (the Worker serves static assets,
which 404) but should be deleted by someone holding the Cloudflare token.

## Rollback

`git revert` plus a redeploy restores the routes and code, but the Azure back ends
are deleted by the same operation, so a revert only restores a Worker that proxies
to nothing. The Moss catalog remains in git history before this change.
