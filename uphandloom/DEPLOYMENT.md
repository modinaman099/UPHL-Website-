# Deploying to cPanel (Phusion Passenger)

Target:
- Application root: `/uphandloom_app`
- Domain: `uphandloom.com`
- Environment: Production

This file documents the deployment that was prepared on **2026-11-19**. Nothing was
uploaded or changed on the server — this is the local preparation only.

## What changed in this repo to make this possible

Three small, additive changes (full project otherwise untouched):

1. **[next.config.ts](next.config.ts)** — added `output: "standalone"`. This makes
   `next build` emit a self-contained server at `.next/standalone/server.js` that
   only needs its own traced `node_modules`, instead of the full project
   `node_modules` (689 MB locally) at runtime.
2. **[package.json](package.json)** — added a `postbuild` script that runs after
   every `next build`, automatically copying `public/` and `.next/static/` into
   the standalone bundle. Next's own docs for standalone output say this copy is
   required and is not done automatically — the script in
   [scripts/copy-standalone-assets.mjs](scripts/copy-standalone-assets.mjs) does it
   portably (via Node's `fs.cpSync`, not a shell `cp` command).
3. **[app.js](app.js)** (new, project root) — the file Passenger's Node
   integration looks for by name. It does not implement a server itself; it
   just `require()`s the generated `.next/standalone/server.js`. Next's docs
   explicitly say a hand-written custom server and `output: "standalone"`
   cannot be combined, so `app.js` deliberately contains no server logic of
   its own.

All three were locally validated: a clean `rm -rf .next && npm run build` ran
the postbuild copy automatically, and `PORT=9100 node app.js` served all 6
routes, every image asset, the `next/image` optimization endpoint, and both
Blender frame sequences (289 frames at `/workflow/1600/`, 433 frames at
`/workflow-floating/1440/`) with identical results to the non-standalone build
tested earlier.

## ⚠️ The one thing you must not do: do not upload node_modules from this Mac

This development machine is **macOS, arm64 (Apple Silicon)**. Two packages in
this project's dependency tree install platform-specific native binaries:

- `sharp` (used by `next/image` for on-the-fly optimization) — installs
  `@img/sharp-darwin-arm64`
- `lightningcss` (used by Tailwind CSS 4's build) — installs
  `lightningcss-darwin-arm64`

When I ran the local validation build, the resulting
`.next/standalone/node_modules` physically contains `sharp-darwin-arm64`. If
that exact folder were uploaded to a Linux x86_64 cPanel server (the
near-universal case), `sharp` would fail to load at runtime — most likely
breaking image optimization or crashing the app on first image request.

**The fix is the same regardless of architecture, so it doesn't require
guessing the server's specs: the build must run on the server itself.**
`npm install` resolves the correct native binaries for whatever OS/CPU the
server actually has, automatically. Do not run `next build` here and upload
`.next/`; run it there.

## Exactly what to upload

Upload the project **source**, not build output and not dependencies. The
server will install and build for itself.

### Upload these
```
app.js
next.config.ts
package.json
package-lock.json
tsconfig.json
eslint.config.mjs
scripts/copy-standalone-assets.mjs
public/                      (all images + both Blender frame sequences)
src/                         (all app routes, components, data, lib)
```

### Do NOT upload these
```
node_modules/        — must be installed fresh on the server (npm install)
.next/                — must be built fresh on the server (npm run build)
.git/                 — version control metadata, not needed to run the app
.DS_Store             — macOS artifact
scripts/*.py, *.mjs other than copy-standalone-assets.mjs
                      — the Blender previs pipeline; build-time tooling only,
                        not needed to serve the site
docs/                 — internal documentation only
```

> Note: this repo currently has some pre-existing loose ends from before this
> deployment task — a stray `src/app/page 2.tsx` (unused create-next-app
> boilerplate; Next's router ignores it) and duplicate `" 2"`-suffixed files in
> `public/workflow-floating/720/`. Neither breaks the build or the deployment.
> They were flagged in an earlier conversation and intentionally left as-is
> here too, since cleaning them up wasn't part of this task.

## Steps to run on the server (cPanel)

1. **cPanel → Setup Node.js App → Create Application**
   - Node.js version: select **20.9 or newer** (see "Still need to confirm"
     below — pick whatever LTS version ≥20.9 the dropdown offers)
   - Application mode: **Production**
   - Application root: `uphandloom_app`
   - Application URL: `uphandloom.com`
   - Application startup file: `app.js`

2. Upload the source files listed above into `/uphandloom_app` (via Git
   Version Control, File Manager, or SFTP — whichever cPanel offers).

3. In the cPanel Node.js app page, use **"Run NPM Install"**, or open its
   provided terminal command (it activates the correct Node virtual
   environment first) and run:
   ```
   npm install
   ```
   This resolves platform-correct binaries for `sharp` and `lightningcss`
   automatically — nothing to configure manually.

4. In the same terminal, build the app:
   ```
   npm run build
   ```
   This runs `next build` followed automatically by the `postbuild` copy
   step, leaving a ready-to-run `.next/standalone/` with its own `public/`
   and `.next/static/` copied in.

5. **Restart the application** from the cPanel Node.js app page (or touch
   `tmp/restart.txt` if your cPanel version uses that convention). Passenger
   will then run `app.js`, which hands off to `.next/standalone/server.js`.

6. Visit `https://uphandloom.com` and verify:
   - All 6 routes load (`/`, `/about`, `/services`, `/sectors`, `/projects`,
     `/contact`)
   - Images render, including the hero image and client logos
   - Both workflow scroll animations play smoothly
   - No console errors in the browser devtools

## Still need to confirm with your host (not inspectable from this machine)

These were raised before this build was prepared and remain open:

- **Node.js version available** in cPanel's Node.js app dropdown — must be
  ≥20.9 (declared by `next`'s own `package.json engines` field). If the host's
  options cap out below that, this is a hosting-plan limitation, not something
  fixable by changing the app.
- **Server architecture** — expected to be Linux x86_64 on virtually all
  cPanel hosts, but worth a one-line confirmation from your host or via SSH
  (`uname -m`) before the first deploy.
- **Per-process memory limit (LVE)** — a self-hosted Next.js server idled at
  ~60–75 MB RSS locally; budget headroom above that for real traffic plus
  `sharp`'s image-resizing bursts. Ask your host what the LVE/CloudLinux
  memory cap is for Node/Passenger apps on your plan.
- **Disk quota** — `node_modules` installed fresh will be smaller than the
  local 689 MB (standalone traces only what's used — this build's standalone
  folder was 105 MB locally, including a copy of every image/frame asset), but
  confirm the account has comfortable headroom regardless.

## Rollback

If anything goes wrong after deploying, the server-side state (its own
`node_modules` and `.next/`) can simply be deleted and rebuilt from the
uploaded source — nothing here mutates data outside the application
directory itself.
