# Contributing to store-planogram-ui

Thank you for your interest in contributing to store-planogram-ui! This guide explains how to set up your environment, run checks locally, and understand our CI/CD pipeline.

## Table of Contents

- [Getting Started](#getting-started)
- [Local Development](#local-development)
- [Running Checks Locally](#running-checks-locally)
- [CI/CD Pipeline](#cicd-pipeline)
- [Pull Request Process](#pull-request-process)
- [Troubleshooting](#troubleshooting)

## Getting Started

### Prerequisites

- Node.js 18.x or 20.x (we test against both)
- npm 9+
- Git

### Fork and Clone

```bash
git clone https://github.com/YOUR-USERNAME/store-planogram-ui.git
cd store-planogram-ui
npm install
```

## Local Development

### Project Structure

This is an npm workspaces monorepo:

- `packages/planogram-ui/` — the publishable React library
- `apps/demo/` — a Vite SPA for integration testing
- `docs/` — API specification and documentation

### Running the Demo App

```bash
npm run dev
# Opens http://localhost:3000 with hot reload
```

### Running Commands in Workspaces

```bash
# Build only the library
npm run build --workspace=packages/planogram-ui

# Build only the demo app
npm run build --workspace=apps/demo

# Type-check the entire monorepo
npm run typecheck

# Lint all source files
npm run lint
```

## Running Checks Locally

**Before pushing code, run these commands locally** to catch issues early:

### 1. Lint Code (ESLint)

```bash
npm run lint
```

**What it validates:**
- Code style consistency (semicolons, spacing, naming)
- No unused variables
- No console.log in production code
- React hook rules

**If it fails:**
- Read the error message (file:line:column)
- Fix the issue in your editor
- Run `npm run lint` again

### 2. Type Check (TypeScript)

```bash
npm run typecheck
```

**What it validates:**
- Type safety in strict mode
- No implicit `any` types
- Function parameter types match usage
- Return types are correct

**If it fails:**
- Read the error: `path/to/file.ts:123:45 - error TS2322: Type 'string' is not assignable to type 'number'`
- Fix the type mismatch in your code
- Run `npm run typecheck` again

### 3. Build

```bash
npm run build
```

**What it validates:**
- Library builds to ESM, UMD, and type definitions
- Demo app builds to production-ready HTML/JS/CSS

**If it fails:**
- Check build output for errors (usually linked to specific files)
- Fix the issue and rebuild

## CI/CD Pipeline

When you open a pull request or push to main, our GitHub Actions pipeline automatically runs **the exact same checks** you ran locally. This ensures consistency and prevents broken code from merging.

### What the Pipeline Does

```
1. Setup (5-10s)
   └─ Install npm dependencies with cache

2. Lint (parallel, 30-60s)
   └─ ESLint validates code style on both Node 18 & 20

3. TypeCheck (parallel, 30-60s)
   └─ TypeScript validates types on both Node 18 & 20

4. Build Library (parallel, 1-2 min)
   └─ Vite builds @store/planogram-ui to dist/ on both Node versions
   └─ Validates ESM, UMD, and type definitions exist

5. Build Demo (parallel, 1-2 min)
   └─ Vite builds demo SPA on both Node versions
   └─ Validates integration with library works

Total: ~3-5 minutes per Node version, cached
```

### GitHub Actions Workflow

The workflow file is `.github/workflows/ci.yml`. Key design decisions:

- **Triggers**: Runs on all PRs and pushes to main
- **Matrix**: Tests against Node 18.x and 20.x to catch version-specific issues
- **Caching**: Dependencies are cached by npm hash (package-lock.json)
- **Fail-fast**: If any Node version fails, we don't waste time on the other
- **Pinned Actions**: All external actions are pinned to commit SHAs (security best practice)
- **Minimal Permissions**: Workflow only has read access to repository

### How to Read CI Results

#### PR Status Check

When you open a PR, GitHub shows a status check:

- ✅ **All checks passed** — You can merge (if approved)
- ❌ **Some checks failed** — Click "Details" → "GitHub Actions" → See the failing job

#### Reading Failed Jobs

1. Click the failed job name (e.g., "Lint")
2. Expand the failing step (e.g., "Run ESLint")
3. Look for the error message with file:line:column
4. Fix the issue locally and push again

**Example:**
```
Run ESLint
packages/planogram-ui/src/index.ts:42:10 - error: Unexpected console statement
```

Fix: Remove or comment out the console.log at line 42

#### Common Job Failures

| Job | Common Cause | Fix |
|-----|--------------|-----|
| Lint | Unused variable, missing semicolon | Run `npm run lint`, fix errors |
| TypeCheck | Type mismatch, missing type annotation | Run `npm run typecheck`, adjust types |
| Build Library | Syntax error, missing import | Run `npm run build --workspace=packages/planogram-ui`, check error |
| Build Demo | Breaking change to library API | Run `npm run build --workspace=apps/demo`, check import errors |

## Pull Request Process

### Before Opening a PR

1. **Create a feature branch** (not on main):
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes** and run local checks:
   ```bash
   npm run lint
   npm run typecheck
   npm run build
   ```

3. **Commit with a descriptive message**:
   ```bash
   git commit -m "feat: add feature description"
   ```

4. **Push to your fork**:
   ```bash
   git push origin feature/your-feature-name
   ```

### Opening a PR

1. Go to the repository and click "New Pull Request"
2. Select your branch → "Create Pull Request"
3. **Fill in the template:**
   - What does this PR do?
   - Why is it needed?
   - How do I test it?

4. Wait for CI to run (green checkmarks = all good)

### PR Merge Requirements

Before a PR can be merged:

- ✅ All CI checks must pass (lint, typecheck, build-library, build-demo)
- ✅ At least one code review approval (if applicable)
- ✅ Branch must be up-to-date with main
- ✅ No merge conflicts

## Troubleshooting

### "My local build passed, but CI failed"

**Likely cause:** Different Node version

**Fix:** Ensure you're using Node 18 or 20 (check `node -v`). CI tests both versions; your local environment might differ.

### "Unused variable error in CI but not locally"

**Cause:** You have `noUnusedLocals: true` in tsconfig (strict mode). Your editor may not enforce it.

**Fix:** Run `npm run typecheck` locally to see the same errors.

### "Cache not working (CI is slow)"

**Cause:** If CI is consistently > 10 minutes, cache may not be hit.

**Check:**
- Did you modify `package-lock.json`? Cache is keyed to this file; changes invalidate the cache.
- Are you using a fresh branch from main? First run will be slow; subsequent runs should be faster.

### "Actions/setup-node action fails"

**Cause:** Rare; usually means Node.js release server is down.

**Fix:** Retry the workflow (click "Re-run" in GitHub Actions tab). Usually resolves on its own.

### "Merge button is disabled"

**Cause:** Branch protection is enforcing that CI checks must pass.

**Fix:**
- Wait for all CI jobs to finish (green checkmarks)
- If a job failed, fix locally, push again, and wait for re-run
- If your branch is behind main, click "Update branch" to bring it up-to-date

## Code Quality Standards

We maintain high code quality through automated checks:

1. **Linting** — Consistent style, no suspicious patterns
2. **Type Safety** — TypeScript strict mode catches bugs before runtime
3. **Build Validation** — Ensures library and demo always work together
4. **Multi-version Testing** — Catches Node.js version-specific issues

When CI catches an issue, **it's not a rejection**—it's feedback. The goal is to help you write better code.

## Security Best Practices

- **Never hardcode API keys or secrets** in code; use GitHub repository secrets
- **Use npm ci** (not `npm install`) for reproducible, secure dependency installation
- **Keep dependencies up-to-date** — GitHub Dependabot notifies you of security updates
- **Review dependencies** before merging Dependabot PRs; check the changelog for breaking changes

## Need Help?

- **GitHub Issues** — Bug reports, feature requests
- **Discussions** — Questions, ideas, general discussion
- **Security Issues** — Email security@example.com (do not open a public issue)

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Happy coding! 🎉
