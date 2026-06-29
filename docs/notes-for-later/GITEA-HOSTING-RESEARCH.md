# Git Hosting Research — Multi-Tenant SaaS

## Architecture Context

Each restaurant customer gets:
- A full copy of this codebase (custom frontend + backend)
- Their own Cloudflare Workers/Pages project
- Their own D1 database, R2 bucket, KV namespace

Repos sit idle 99.9% of the time. They're only touched when:
1. Provisioning a new customer (rare)
2. Merging a new feature from the template (very rare)

Customers never interact with the git host directly — they only see the deployed website.

---

## Gitea — Access Control

Gitea has full granular access control out of the box:

- **Organizations** — all customer repos live under your org
- **Teams within orgs** — create teams with specific repo access and permission levels (Read / Write / Admin)
- **Per-repo permissions** — add individual users or teams directly to specific repos
- **Roles**: Owner, Admin, Write, Read — assignable per team or per user

Practical example:
- Support engineer A → team with access to their assigned customer repos only
- Support engineer B → different team, different repos
- You (owner) → see everything

No plugins or extensions needed — this is built into Gitea's core.

---

## Why Not GitHub / GitLab Cloud

- 100k repos × org-level management = painful
- GitHub Enterprise / GitLab Ultimate pricing gets expensive at scale
- API rate limits become a real concern when scripting bulk operations
- No meaningful benefit over self-hosted for this use case

---

## Recommendation: Self-Hosted Gitea (EU Hetzner)

**Gitea** (or its fork **Forgejo**) is a lightweight Go binary — minimal CPU/RAM requirements. The only real cost is storage.

### Storage Estimate

| Scenario | Storage | Why |
|----------|---------|-----|
| Fresh repos (no template history copied) | ~1 TB at 100k customers | ~10MB source per repo |
| Full template history copied per repo | ~13 TB at 100k customers | 130MB × 100k |

**Recommendation: initialize customer repos fresh** (not cloned from template history). Template history only matters for your dev workflow. When pushing updates to customers, add the template as a named `upstream` remote — git will find common objects and merge correctly without needing shared fork history.

### Why EU Over US Hetzner

- Hetzner's **Storage Box** product (cheapest bulk storage) is EU/Finland only — not available in US locations
- Hetzner US dedicated server selection is limited, fewer HDD-heavy storage-optimized options
- US options are 2-3× more expensive for equivalent storage
- Geographic distance is invisible to customers (they hit Cloudflare, not Gitea)
- Only affects you when provisioning/merging — adds ~2-3 seconds to a rare operation

### Cost Estimate (EU Hetzner)

| Storage need | Option | Cost/month |
|---|---|---|
| ~1 TB (fresh repos) | Storage Box BX11 (1TB) | €3.20 |
| ~5 TB | Storage Box BX21 (5TB) | €10.90 |
| ~13 TB (full history) | Storage Box BX41 (20TB) | €40.60 |

At fresh-repo approach: essentially negligible per-customer cost (~€0.0002/customer/month at 100k).

### Total Cost (Storage Box + Gitea VPS)

| Scenario | Storage Box | VPS (Gitea process) | Total/month |
|----------|------------|---------------------|-------------|
| Fresh repos ~1TB | BX11 €3.20 | CX22 €4-6 | **~€8-10** |
| Full history ~13TB | BX41 €40.60 | CX22 €4-6 | **~€45** |

Gitea is a lightweight Go binary — a 2 vCPU / 2GB RAM VPS handles thousands of concurrent users comfortably. Storage Box mounts as network storage (SFTP/Samba) to the VPS.

### Hetzner Storage Box Pricing
https://www.hetzner.com/storage/storage-box

---

## Hetzner Business Risk Assessment

- **Founded**: 1997 (~30 years old)
- **Ownership**: Privately held by the Hetzner family — no VC pressure, no debt
- **Infrastructure**: Owns datacenters outright (Germany ×3, Finland, US, Singapore)
- **Employees**: ~600
- **Risk of going out of business**: Very low — profitable, debt-free, long track record

Not SOC 2 / HIPAA certified — irrelevant for restaurant customers.

---

## Update Strategy Across Customer Repos

When a new feature ships that touches frontend files (e.g. new charge type in Checkout.vue):

1. Add template repo as `upstream` remote in each customer repo (one-time setup at provisioning)
2. New feature lands in template `main` branch
3. Script opens automated PRs against all customer repos (`git fetch upstream && git merge upstream/main`)
4. Review + merge per customer (or auto-merge if no conflicts)

Conflict surface shrinks significantly if checkout pages are refactored to render dynamic charge lists rather than hardcoded markup — see **Multi-Tenant SaaS Architecture** section in `PRE-PRODUCTION-WORK.md`.

---

## Alternatives Considered

| Option | Why Rejected |
|--------|-------------|
| GitHub (cloud) | Expensive at scale, org management friction |
| GitLab (cloud) | Same issues |
| Hetzner US | 2-3× more expensive, no Storage Box product |
| AWS CodeCommit | Deprecated, expensive |
| Backblaze B2 | Object storage only, can't run git server directly |
