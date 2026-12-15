# Codex development harness
These are project instructions and proposed integrations, not installed agents or active hooks. Verify installed Codex version, current official docs, available tools and permissions before creating native config. Prefer a small team and parallelize only independent tasks.

## Development agents
| Role | Scope and output |
|---|---|
| Lead/orchestrator | phase plan, integration, conflict resolution, final evidence |
| Researcher | reference observations, official docs, licenses, source links |
| Creative/art director | moodboard, composition, tokens, storyboard review |
| 3D artist | Blender/GLB asset manifest, named parts, pivots, lighting |
| Technical artist | shaders, particles, liquid alternatives, GPU budget |
| Motion engineer | GSAP timelines, reverse scroll, reduced motion |
| Frontend engineer | accessible Next.js components, responsive UI, API integration |
| Backend architect | FastAPI domain boundaries, typed services and API contracts |
| DB engineer | PostgreSQL constraints, migrations, transactions, query plans |
| AI engineer | typed tools, grounding, evaluations, approvals |
| Security reviewer | independent auth/tenant/injection/payment review |
| QA/visual reviewer | independent test cases, screenshots, reproducible failures |
| Performance engineer | bundle/GPU/API measurements and regression budgets |
| DevOps | Docker, CI, secrets, deploy/restore plan |
For landing use lead, researcher, creative, 3D/motion, frontend and independent QA/performance. One writer per file or use isolated worktrees; reviewers read-only by default. Each delegated task specifies scope, files, acceptance criteria and expected report. If subagents unavailable, execute sequential role passes and disclose. Never claim independent review if same agent did it.

## Skills
Starter SKILL.md files under .agents/skills contain focused instructions. Check actual skill discovery in local Codex; if not recognized, read them explicitly or use supported repo skill directory after verifying docs. Add skills only as phases need them. Skills are guidance, not executable integrations.

## MCP setup matrix
| MCP | Use | Stage / permissions |
|---|---|---|
| OpenAI Docs | current Codex and API docs | 01A, read-only |
| Firecrawl | research public references/case studies | 01A, user key if required; public URLs only |
| Context7 | current library APIs | 01A, read-only |
| Playwright | browser screenshots and interactions | 01A/B, local app only initially |
| shadcn | component registry discovery | 01A, review generated code |
| Blender | optional assisted modeling | 01B/C, third-party vetting and explicit trust |
| Figma | optional design specs | 01A, read-only unless approved |
| GitHub | issues/PRs | 02, read-only by default; writes require approval |
| PostgreSQL | inspect dev schema | 02+, least-privilege read-only synthetic DB |
| Sentry | inspect errors | 13, redact sensitive data |
Docker CLI is sufficient; no Docker MCP required. Do not enable all tools at once. Verify official publisher, version, transport, permissions, credentials, costs, and smoke-test one safe operation. Never paste API keys into repo. Use environment variables or approved secret store. No unrestricted production DB or shell MCP.

Verified OpenAI docs setup command (run locally only if desired):
```powershell
codex mcp add openaiDeveloperDocs --url https://developers.openai.com/mcp
codex mcp list
```
Other servers: consult official installation docs for current syntax rather than invent commands. Record connection status and evidence in PROJECT_STATUS.md.

## Hooks and independent gates
| Logical event | Action | Enforcement |
|---|---|---|
| Session start | read plan/status/phase, inspect git | native hook if supported or AGENTS instructions |
| Before risky tool | prevent destructive writes, secrets, unauthorized network | sandbox/approval + supported pre-tool hook |
| After edits | targeted lint/types or Ruff/Pytest | supported post-tool hook or task script |
| Task completion | check phase scope, evidence and status update | supported stop hook or manual gate |
| Visual milestone | Playwright screenshots, console, accessibility, reduced motion | explicit task script/CI |
| Commit | secret scan and formatting | Git pre-commit |
| PR | lint/types/tests/build, integration/E2E | GitHub Actions |
Hook event names above are conceptual, not claimed native schema. In 01A inspect official hook docs and local version; propose minimal configuration and safe cross-platform scripts, show commands before user trusts hooks. Never install untrusted hooks or rely on them as security boundary. Avoid recursive hooks, long-running full suites on every edit, hidden network calls, auto commits/pushes or automatic phase progression. If native hooks unsupported, use scripts and CI; record fallback. Keep hook failures visible.

## Sources for configuration
- https://developers.openai.com/cookbook/examples/codex/iterating-development-workflows-with-codex — repository guidance and phase harness conventions.
- https://developers.openai.com/plugins/build/skills — skill metadata and workflow design.
- https://developers.openai.com/learn/docs-mcp — OpenAI docs MCP setup.
- https://developers.openai.com/plugins/build/plugins — hook trust and plugin packaging; verify native project hook schema separately.
- https://threejs.org/ ; https://r3f.docs.pmnd.rs/ ; https://gsap.com/docs/v3/Plugins/ScrollTrigger/ ; https://motion.dev/ — rendering/motion docs.
