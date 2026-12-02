# Cloudflare

Current state of the Cloudflare resources this repository owns. Facts come from
`wrangler.jsonc` and the linked records. Values no record establishes are marked
unknown. Out-of-band operations are journaled in [changes](changes/README.md).

- Account: `3d873c2936146d4f557d0c2b469f69ac` ([2026-09-26 record](changes/2026-09-26-moss-catalog-promotion.md)).
- Worker: `brandoriv-dev`, entry `mcp/worker.ts`, static assets from `./dist` bound as `ASSETS`.
- Zone and source routes: `brandoriv.dev`; `brandoriv.dev/mcp*` runs the Worker first.
  Other paths are served as static site assets. The `/ledger*` and `/moss*` routes
  were removed from source by the
  [2026-12-02 retirement record](changes/2026-12-02-retire-ledger-and-moss-routes.md)
  (planned until that PR is merged and deployed and the zone routes are read back).
- `/mcp`: retired. Every MCP path returns HTTP 410
  ([2026-09-30 retirement](changes/2026-09-30-retire-original-mcp.md)). From the
  [2026-10-12 source change](changes/2026-10-12-retire-mcp-surface.md) the 410 is
  hard-coded, the MCP code is removed and `MCP_RETIRED` is gone; deployed 2026-10-12 as
  Worker version `10ba2a08-ead0-4414-919a-f609b181aaae`
  ([deployment](changes/2026-10-12-deploy-mcp-retirement-and-delete-policies-kv.md)).
- `/ledger`: retired (formerly proxied to the Azure origin in `LEDGER_ORIGIN`); no
  route in source after the 2026-12-02 record. The Function App belonged to another
  repository; see the [Azure ownership register](../azure/2026-10-03-ownership-register.md).
- Terrarium's repository, Azure resources and identity were deleted on 2026-10-09.
  The `/harness` upstream and route are removed; production returns 404 and the zone
  route list has no `/harness` route (readback 2026-10-12;
  [retirement plan](changes/2026-10-09-retire-terrarium-route.md)).
- `/moss`: retired (formerly the vendored Moss catalog); no route in source after the
  2026-12-02 record. History: git history before that change.
- KV: namespace `brandoriv-dev-mcp-policies`, ID `06c32c63f1bd4f8494592661cedff41c`,
  was bound as `MCP_POLICIES` ([v1.9.0 deployment](changes/2026-09-19-v1.9.0-deployment.md)).
  The binding was removed by the 2026-10-12 deployment, and the namespace, which by
  then held no keys, was deleted
  ([record](changes/2026-10-12-deploy-mcp-retirement-and-delete-policies-kv.md)).
- Secrets: the Worker secret list was empty after the
  [2026-09-30 credential cleanup](changes/2026-09-30-clean-retired-mcp-cloud-resources.md).
- Latest recorded Worker version: `3c916fd6-6bd9-4cf5-a6e1-ea0b598e97d2`
  ([2026-10-03 Moss release synchronization](changes/2026-10-03-moss-release-synchronization.md)).
  Routine deployments are not journaled, so later versions may exist.
- Deployment path: `.github/workflows/ci.yml` is prepared to check and deploy
  passing current-main commits from the device through the production environment.
  The existing Workers Builds integration will be retired after a verified
  device deployment. The
  [2026-10-03 audit documentation release](changes/2026-10-03-audit-docs-release.md)
  observed no automatic deployment after its merge and published with Wrangler.
- Environments: production only is recorded. Other environments: unknown.
- IaC: `wrangler.jsonc` at the repository root.
