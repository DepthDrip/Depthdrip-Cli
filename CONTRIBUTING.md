# Contributing to DepthDrip

Thank you for your interest in contributing! DepthDrip is a community-driven project and we welcome bug reports, feature requests, documentation improvements, and code contributions.

---

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Making Changes](#making-changes)
- [Commit Convention](#commit-convention)
- [Submitting a Pull Request](#submitting-a-pull-request)
- [Registering a Package](#registering-a-package)
- [Reporting Bugs](#reporting-bugs)
- [Requesting Features](#requesting-features)

---

## Code of Conduct

This project follows our [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you agree to uphold it.

---

## Getting Started

Before writing code, please:

1. Check [open issues](https://github.com/DepthDrip/Depthdrip-Cli/issues) to see if someone is already working on it.
2. For significant changes, open an issue first to discuss the approach.
3. For small fixes (typos, docs, minor bugs), feel free to open a PR directly.

---

## Development Setup

**Requirements:**
- Node.js ≥ 18
- npm ≥ 9

```bash
# Clone the repo
git clone https://github.com/DepthDrip/Depthdrip-Cli.git
cd Depthdrip-Cli

# Install dependencies
npm install

# Build
npm run build

# Run the CLI locally
node ./dist/index.js simulate --amount 10 --asset USDC --file package.json

# Run tests
npm test

# Watch mode during development
npx tsc -p tsconfig.json --watch
```

---

## Project Structure

```
src/
├── index.ts          # CLI entry point — register commands here
├── types.ts          # Shared TypeScript types
├── commands/         # One file per CLI command
├── parsers/          # Manifest parsers (npm, cargo)
├── stellar/          # Stellar SDK integration
└── utils/            # Tree builder, ASCII renderer, table formatter
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for a deeper explanation of how the components fit together.

---

## Making Changes

### Adding a command

1. Create `src/commands/mycommand.ts` with a default async export.
2. Register it in `src/index.ts` using `program.command(...)`.
3. Document the flags in [README.md](README.md).

### Adding a parser

1. Create `src/parsers/myecosystem.ts`.
2. Export `parseManifest(filePath): Promise<{ name: string, deps: Record<string, string> }>`.
3. Wire it into `src/commands/simulate.ts` and `fund.ts` based on file extension.

### Modifying the distribution algorithm

The algorithm lives in `src/commands/simulate.ts` and `fund.ts`. Any change to how allocations are computed should include:
- A clear explanation in the PR description.
- Updated examples in [ARCHITECTURE.md](ARCHITECTURE.md).

---

## Commit Convention

We use [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <short summary>
```

Types:

| Type | When to use |
|------|-------------|
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `refactor` | Code restructure, no behavior change |
| `test` | Adding or fixing tests |
| `chore` | Build, deps, tooling |

Examples:

```
feat(simulate): add --depth flag to cap tree traversal
fix(tree): remove circular reference in buildTree output
docs(contributing): add commit convention section
```

---

## Submitting a Pull Request

1. Fork the repo and create a branch from `main`:
   ```bash
   git checkout -b fix/circular-json-error
   ```
2. Make your changes and ensure the build passes:
   ```bash
   npm run build && npm test
   ```
3. Push your branch and open a PR against `main`.
4. Fill out the PR template — include what changed, why, and how you tested it.
5. A maintainer will review within a few days.

**PR checklist:**

- [ ] `npm run build` passes with no errors
- [ ] `npm test` passes (or tests added for new behavior)
- [ ] Relevant docs updated (README, ARCHITECTURE, etc.)
- [ ] No secrets or credentials committed

---

## Registering a Package

If you're a package maintainer and want to receive donations through DepthDrip, register your Stellar address:

```bash
depthdrip register \
  --package your-package-name \
  --ecosystem npm \
  --address GYOUR_STELLAR_G_ADDRESS \
  --keypair ~/.depthdrip/keypair.json
```

For Cargo packages, use `--ecosystem cargo`.

You only need to register once. Your address is stored in the Soroban on-chain registry and can be updated at any time by signing with the same keypair.

---

## Reporting Bugs

Open an issue with:

- The command you ran (redact any secrets)
- The full error output
- Your Node.js version (`node --version`)
- Your OS

---

## Requesting Features

Open an issue tagged `enhancement` and describe:

- The problem you're trying to solve
- Your proposed solution or API
- Any alternatives you considered

---

For security vulnerabilities, please see [SECURITY.md](SECURITY.md) — do **not** open a public issue.
