# DepthDrip CLI

> Fund the open-source projects you depend on — automatically, proportionally, and on-chain.

**DepthDrip** is an open-source command-line tool that parses your project's dependency manifest (`package.json` or `Cargo.toml`), resolves the transitive dependency graph, maps packages to Stellar wallet addresses via an on-chain [Soroban](https://soroban.stellar.org/) smart contract registry, and distributes a donation proportionally down the tree using [Stellar Path Payments](https://developers.stellar.org/docs/learn/glossary#path-payment).

[![CI](https://github.com/DepthDrip/Depthdrip-Cli/actions/workflows/ci.yml/badge.svg)](https://github.com/DepthDrip/Depthdrip-Cli/actions)
[![npm version](https://img.shields.io/npm/v/depthdrip)](https://www.npmjs.com/package/depthdrip)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

---

## Table of Contents

- [Why DepthDrip?](#why-depthdrip)
- [How It Works](#how-it-works)
- [Installation](#installation)
- [Quickstart](#quickstart)
- [Commands](#commands)
  - [simulate](#simulate)
  - [fund](#fund)
  - [register](#register)
  - [lookup](#lookup)
  - [graph](#graph)
  - [config](#config)
- [Configuration](#configuration)
- [Output Formats](#output-formats)
- [Project Structure](#project-structure)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [License](#license)

---

## Why DepthDrip?

Open-source software powers nearly every product on the internet, yet maintainers are chronically underfunded. Most donation tools only let you fund the one package you know about — not the dozens of transitive dependencies that do just as much work.

DepthDrip solves this by:

- **Traversing your full dependency tree**, not just direct deps.
- **Distributing funds proportionally** — deeper dependencies receive a smaller but non-zero share.
- **Settling on Stellar** — low fees, near-instant finality, and Path Payments mean funds reach maintainers in the asset they prefer (USDC, XLM, or any Stellar asset).
- **Leveraging a Soroban registry** — package maintainers self-register their Stellar address once, and anyone can query it trustlessly.

---

## How It Works

```
Your project
    │
    ├── parses package.json / Cargo.toml
    ├── resolves transitive dependency graph
    ├── queries Soroban contract for registered addresses
    ├── calculates proportional allocation per package
    └── executes Stellar Path Payments to each maintainer
```

**Distribution algorithm:**

- The root project (level 0) is the source; it receives nothing.
- Level 1 direct dependencies each receive an equal share of the total donation.
- Each package at level L splits its allocation equally across its direct deps at level L+1.
- Recursion is capped at `--depth` (default: 5).
- Packages without a registered Stellar address are skipped; their allocation bubbles up.

---

## Installation

**Requirements:** Node.js ≥ 18

```bash
npm install -g depthdrip
```

Or run without installing:

```bash
npx depthdrip simulate --amount 10 --asset USDC --file package.json
```

---

## Quickstart

**1. Simulate a distribution (no funds sent):**

```bash
depthdrip simulate --amount 10 --asset USDC --file package.json --output tree
```

Example output:

```
my-project
├─ express@^4.18.0
│  ├─ accepts@~1.3.8
│  └─ body-parser@1.20.1
├─ axios@^1.5.0
└─ lodash@^4.17.21
```

**2. Register your package's Stellar address:**

```bash
depthdrip register \
  --package my-package \
  --ecosystem npm \
  --address GCEZWKCA5VLDNRLN3RPRJMRZOX3Z6G5CHCGZRT1GENYHGHCDI5TPLYD4I \
  --keypair ~/.depthdrip/keypair.json
```

**3. Fund your dependencies:**

```bash
depthdrip fund \
  --amount 10 \
  --asset USDC \
  --file package.json \
  --keypair ~/.depthdrip/keypair.json \
  --dry-run
```

Remove `--dry-run` to execute on-chain.

---

## Commands

### `simulate`

Parse a manifest, resolve deps, and preview the distribution — **no funds are moved**.

```bash
depthdrip simulate [options]
```

| Flag | Description | Default |
|------|-------------|---------|
| `--amount <n>` | Total amount to distribute | required |
| `--asset <asset>` | Asset ticker (e.g. `USDC`, `XLM`) | required |
| `--file <path>` | Path to manifest file | `./package.json` |
| `--depth <n>` | Maximum dependency depth | `5` |
| `--output <fmt>` | Output format: `table`, `json`, `tree` | `table` |

---

### `fund`

Execute on-chain Path Payments to all registered packages in the dependency tree.

```bash
depthdrip fund [options]
```

| Flag | Description | Default |
|------|-------------|---------|
| `--amount <n>` | Total amount to distribute | required |
| `--asset <asset>` | Asset ticker | required |
| `--file <path>` | Path to manifest file | `./package.json` |
| `--keypair <path>` | Path to Stellar keypair JSON | required |
| `--dry-run` | Preview payments without submitting | off |

---

### `register`

Register a package name → Stellar G-address mapping in the on-chain registry.

```bash
depthdrip register [options]
```

| Flag | Description |
|------|-------------|
| `--package <name>` | Package name (e.g. `express`) |
| `--ecosystem <name>` | Ecosystem: `npm` or `cargo` |
| `--address <addr>` | Stellar G-address |
| `--keypair <path>` | Path to Stellar keypair JSON used to sign |

---

### `lookup`

Look up the registered Stellar address for a single package.

```bash
depthdrip lookup --package express --ecosystem npm
```

---

### `graph`

Render the dependency graph without any payment context.

```bash
depthdrip graph --file package.json --depth 3 --format ascii
```

| Flag | Description | Default |
|------|-------------|---------|
| `--file <path>` | Manifest file | `./package.json` |
| `--depth <n>` | Max depth | `5` |
| `--format <fmt>` | `ascii`, `json`, `dot` | `ascii` |

---

### `config`

View or edit persistent CLI defaults stored at `~/.depthdrip/config.json`.

```bash
depthdrip config
```

Config keys:

| Key | Description | Default |
|-----|-------------|---------|
| `network` | `testnet` or `mainnet` | `testnet` |
| `contractId` | Soroban registry contract ID | — |
| `rpcUrl` | Soroban RPC endpoint | — |
| `horizonUrl` | Horizon server URL | — |

---

## Configuration

DepthDrip stores its config at `~/.depthdrip/config.json`:

```json
{
  "network": "testnet",
  "contractId": "C...",
  "rpcUrl": "https://soroban-testnet.stellar.org",
  "horizonUrl": "https://horizon-testnet.stellar.org"
}
```

All `config` values can be overridden per-command via environment variables:

```bash
DEPTHDRIP_NETWORK=mainnet depthdrip simulate --amount 10 --asset USDC
```

---

## Output Formats

The `simulate` and `graph` commands support three output formats:

**`--output tree`** — ASCII tree showing the dependency hierarchy:

```
my-project
├─ express@^4.18.0
└─ axios@^1.5.0
```

**`--output table`** — tabular view with package name and allocated amount:

```
┌──────────────────┬──────────────┐
│ package          │ allocation   │
├──────────────────┼──────────────┤
│ express@^4.18.0  │ 5.0000 USDC  │
│ axios@^1.5.0     │ 5.0000 USDC  │
└──────────────────┴──────────────┘
```

**`--output json`** — machine-readable JSON tree of the resolved dependency graph.

---

## Project Structure

```
depthdrip-cli/
├── src/
│   ├── index.ts              # CLI entry point (Commander.js)
│   ├── types.ts              # Shared TypeScript interfaces
│   ├── commands/
│   │   ├── simulate.ts       # simulate command
│   │   ├── fund.ts           # fund command
│   │   ├── register.ts       # register command
│   │   ├── lookup.ts         # lookup command
│   │   ├── graph.ts          # graph command
│   │   └── config.ts         # config command
│   ├── parsers/
│   │   ├── npm.ts            # package.json parser
│   │   └── cargo.ts          # Cargo.toml parser
│   ├── stellar/
│   │   ├── contract.ts       # Soroban contract queries
│   │   ├── payment.ts        # Path Payment execution
│   │   └── horizon.ts        # Horizon server utilities
│   └── utils/
│       ├── tree.ts           # TreeNode builder and ASCII renderer
│       └── format.ts         # Table formatter
├── dist/                     # Compiled output (git-ignored)
├── ARCHITECTURE.md           # System design and internals
├── CONTRIBUTING.md           # How to contribute
├── CHANGELOG.md              # Version history
├── SECURITY.md               # Security policy
├── CODE_OF_CONDUCT.md        # Community standards
└── LICENSE                   # MIT
```

---

## Documentation

| Document | Description |
|----------|-------------|
| [ARCHITECTURE.md](ARCHITECTURE.md) | System design, component breakdown, data flows |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Development setup, PR process, package registration |
| [CHANGELOG.md](CHANGELOG.md) | Version history and release notes |
| [SECURITY.md](SECURITY.md) | Security policy and responsible disclosure |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | Community standards |

---

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for how to get started, run tests, and submit a PR.

Quick start:

```bash
git clone https://github.com/DepthDrip/Depthdrip-Cli.git
cd Depthdrip-Cli
npm install
npm run build
npm test
```

---

## License

[MIT](LICENSE) © DepthDrip Contributors
