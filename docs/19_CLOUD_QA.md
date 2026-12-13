# Core Platform 0.4A — Cloud QA gate

Base: `7b94bf71ee97fdd17889ba8e7855afffff39a696`. No change to frontend, dependencies or production configuration. First versioned migration is the seven-table schema generated and reported by local Better Auth 1.7.30. The verifier compares SQLite schema objects from both scripts, checks foreign keys and refuses drift or an unexpected staging binding. No local user data is migrated.

## Local validation

`pnpm test && pnpm schema:cloud && python3 ops/verify-cloud-qa.py && pnpm typecheck && pnpm build`. No Wrangler on Catalina.

## GitHub Actions

Manual workflow `RECAP Cloud QA` on `main` only. Default `validate`: pinned app dependency install, existing 19 tests, generated schema comparison, build, isolated Wrangler 4.173.1 on Node 24/Linux, dry-run bundle, local D1 migrations and workerd HTTP smoke checks. Fake secrets are local to the smoke process, no registration or email calls. It needs no Cloudflare token. The isolated Wrangler top-level version is pinned; its npm dependency tree is not committed to the app lockfile. The new workflow has not run in the delivery laboratory; inspect logs before proceeding.

Optional `provision-staging` mode after a successful validation run: requires the GitHub Actions secret `RECAP_CLOUDFLARE_TOKEN` scoped only to the RECAP account. It repeats all gates, applies the versioned migration to `recap-staging` and deploys `recap-app-staging` with workers.dev, previews and cloud API disabled. No production operation or public exposure intended. Migration and deploy are separate remote operations; if the latter fails, the staging migration may remain applied. Check migration status before retrying. Do not manually drop tables. No automatic push trigger. No secrets in the repository.

## Still pending

Real browser QA against a reachable staging Worker, Brevo credentials and verified sender, HTTPS origin, secret storage, reset UI, test accounts, rate-limit/CPU/rows measurements, security and privacy gates. The local smoke checks do not measure production CPU or authenticate a real account. Do not enable production or import any fictional users.
