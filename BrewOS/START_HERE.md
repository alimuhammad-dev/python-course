# Start here

The landing preview lives in `apps/web`. Use Node.js 24 and npm 11 to match the local verification environment. From the repository root in PowerShell, run:

```powershell
Set-Location apps/web
npm.cmd ci
npm.cmd run dev -- --hostname 127.0.0.1 --port 3174
```

Open [the landing preview](http://127.0.0.1:3174/) or [the machine playground](http://127.0.0.1:3174/playground). Use `npm` in place of `npm.cmd` on macOS or Linux.

To check and serve the production build from the same directory, stop the dev server and run:

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
npm.cmd run start -- --hostname 127.0.0.1 --port 3174
```

The landing uses a local espresso model and sample menu, order, sales, and stock data. The cart is session-local React state. There are no credentials or backend services to configure. Reduced motion and unavailable WebGL use the poster. Without JavaScript, the menu, order journey, sample sales, and stock insight remain readable.

Read [project status](PROJECT_STATUS.md) for the current review gate, [repository instructions](AGENTS.md) for contributor guidance, and [asset provenance](docs/espresso-craft-asset.md) for the original model.

## Archived kickoff prompts

### Initial planning prompt
Read AGENTS.md, PROJECT_PLAN.md, DESIGN_SYSTEM.md, AGENT_WORKFLOW.md, PROJECT_STATUS.md and docs/phases/01-LANDING_PAGE.md. Inspect the repository and my local environment without destructive changes. Begin Phase 01A only. Verify which skills, subagents, MCPs and hooks my installed Codex supports using current official documentation. Propose minimal safe setup and identify any approvals or credentials needed; do not install unreviewed integrations. Research the reference websites, record concrete observations and create an original Italian Barista visual direction. Scaffold a minimal Next.js TypeScript frontend only if the repo is empty and the required setup is approved. Build the static accessible landing foundation and tokens, not the full 3D site yet. Run available checks, show evidence, update PROJECT_STATUS.md and stop for my review. Do not implement backend, database, auth, payment or AI. Do not push or deploy.

### Phase 01B prompt
Read current status and phase plan. Execute 01B only: creative playground with scroll-controlled coffee objects, particle morphing, reversible exploded espresso machine, motion graphics and reduced-motion fallback. Use the approved Italian Barista tokens. Capture screenshots at key states and record performance and limitations. Update status and stop for review.

For future sessions: "Read AGENTS.md and PROJECT_STATUS.md. Resume the next approved task only; inspect existing work and do not rebuild completed features."
