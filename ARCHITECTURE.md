# Architecture

DepthDrip is a Node.js CLI tool written in TypeScript. It orchestrates four distinct concerns: manifest parsing, dependency tree construction, on-chain registry lookups, and Stellar payment execution. This document covers the design of each layer and how they compose together.

---

## Table of Contents

- [High-Level Overview](#high-level-overview)
- [Component Breakdown](#component-breakdown)
- [Data Flow](#data-flow)
- [Distribution Algorithm](#distribution-algorithm)
- [Stellar Integration](#stellar-integration)
- [On-Chain Registry (Soroban)](#on-chain-registry-soroban)
- [Configuration System](#configuration-system)
- [Error Handling Strategy](#error-handling-strategy)
- [Adding a New Command](#adding-a-new-command)

---

## High-Level Overview

```
┌─────────────────────────────────────────────────────────┐
│                     CLI (Commander.js)                  │
│                     src/index.ts                        │
└────────────┬────────────────────────────────────────────┘
             │ dispatches to
     ┌───────▼────────┐
     │   Commands     │  simulate / fund / register / lookup / graph / config
     │ src/commands/  │
     └──┬──────┬──────┘
        │      │
   ┌────▼──┐ ┌─▼──────────┐
   │Parsers│ │  Stellar   │
   │npm.ts │ │ contract.ts│  ← queries Soroban registry
   │cargo  │ │ payment.ts │  ← submits Path Payments
   └────┬──┘ │ horizon.ts │  ← Horizon server utilities
        │    └────────────┘
   ┌────▼──────────┐
   │  Utils        │
   │  tree.ts      │  ← TreeNode builder + ASCII renderer
   │  format.ts    │  ← cli-table3 formatter
   └───────────────┘
```

---

## Component Breakdown

### `src/index.ts` — CLI Entry Point

Registers all sub-commands using [Commander.js](https://github.com/tj/commander.js). Each command is a separate async function imported from `src/commands/`. Commander handles argument parsing, help text generation, and routing.

### `src/commands/`

Each file exports a single default async function that accepts the parsed options object from Commander.

| File | Responsibility |
|------|---------------|
| `simulate.ts` | Parse manifest → build tree → compute allocations → render output |
| `fund.ts` | Same as simulate, but submits real Stellar Path Payments |
| `register.ts` | Sign and submit a package→address mapping to the Soroban contract |
| `lookup.ts` | Query the Soroban contract for a single package address |
| `graph.ts` | Render the dependency tree without payment context |
| `config.ts` | Read/write `~/.depthdrip/config.json` |

### `src/parsers/`

Parsers are responsible for reading a manifest file and returning a normalized `{ name, deps }` object. `deps` is a flat `Record<string, string>` of `{ packageName: versionSpec }`.

- **`npm.ts`** — reads `package.json`, merges `dependencies` and `devDependencies`.
- **`cargo.ts`** — reads `Cargo.toml` using the `toml` package, extracts `[dependencies]`.

Both parsers return the same shape so the rest of the pipeline is ecosystem-agnostic.

### `src/utils/tree.ts`

Builds and renders the dependency tree.

```typescript
interface TreeNode {
  name: string;
  version?: string;
  children: TreeNode[];
}

function buildTree(manifest, maxDepth): TreeNode
function renderTree(node, prefix, isLast): string   // ASCII art
```

`buildTree` returns a plain `TreeNode` — no framework objects, no circular references. `renderTree` produces Unicode box-drawing ASCII output suitable for terminals.

### `src/utils/format.ts`

Wraps [cli-table3](https://github.com/cli-table/cli-table3) to render an array of row objects as a formatted terminal table.

### `src/stellar/`

| File | Responsibility |
|------|---------------|
| `contract.ts` | HTTP calls to the Soroban RPC to batch-resolve package names to Stellar G-addresses |
| `payment.ts` | Constructs and submits Stellar Path Payment Strict Send transactions |
| `horizon.ts` | Instantiates the Horizon `Server` object for account/sequence lookups |

All Stellar operations require `@stellar/stellar-sdk`. The SDK is declared as a runtime dependency and type-shimmed for environments where it isn't installed.

---

## Data Flow

### `simulate` command

```
1. parseManifest(file)          → { name, deps: { pkg: version, … } }
2. buildTree(manifest, depth)   → TreeNode (plain, serializable)
3. batchLookup(packages)        → { pkg: { address? }, … }  [contract.ts]
4. compute allocations          → [{ package, allocation }]
5. render (table | tree | json) → stdout
```

### `fund` command

Steps 1–4 are identical to `simulate`. At step 5:

```
5. for each (address, amount) pair:
     sendPathPayment(server, secret, address, asset, amount)
6. report success/failure per payment
```

---

## Distribution Algorithm

Given a total donation `T` and a dependency tree:

1. Level 0 is the root project. It sends funds but receives none.
2. Each direct dependency at level 1 receives `T / N` where `N` is the count of level-1 deps.
3. Each level-1 dep splits its own allocation equally among its children at level 2.
4. This continues recursively until `--depth` is reached.
5. Any package without a registered Stellar address is skipped; its allocation is not redistributed (it is effectively forfeited — by design, to keep the math simple and avoid surprising the user).

Example — `T = 100`, three direct deps (A, B, C), B has two children (D, E):

```
root            (sends 100)
├── A           receives 33.33
├── B           receives 33.33
│   ├── D       receives 16.67
│   └── E       receives 16.67
└── C           receives 33.33
```

---

## Stellar Integration

DepthDrip uses the official [`@stellar/stellar-sdk`](https://github.com/stellar/js-stellar-sdk).

**Path Payments** (`PathPaymentStrictSend`) are used because they allow the sender to denominate in any Stellar asset and the receiver to receive in any other asset, with the DEX or liquidity pools bridging the gap automatically. This means a donor paying in USDC can fund a maintainer who registered in XLM with no additional steps.

**Networks:**

| Network | Horizon URL | Soroban RPC |
|---------|-------------|-------------|
| Testnet | `https://horizon-testnet.stellar.org` | `https://soroban-testnet.stellar.org` |
| Mainnet | `https://horizon.stellar.org` | `https://soroban-mainnet.stellar.org` |

Network selection is controlled by `config.network` (default: `testnet`).

**Key handling:**
- Private keys are read from a local keypair JSON file (`--keypair`).
- Keys are never logged or transmitted outside the Stellar network.
- The CLI never stores secrets in `~/.depthdrip/config.json`.

---

## On-Chain Registry (Soroban)

The registry is a [Soroban](https://soroban.stellar.org/) smart contract that maps:

```
(ecosystem: string, package_name: string) → stellar_address: string
```

Anyone can call `lookup` to read an entry. Only the keyholder who registered a package can update it (enforced by contract-level authorization).

`contract.ts` communicates with the registry via the Soroban RPC JSON-RPC interface (`simulateTransaction` for reads, `sendTransaction` for writes).

The contract ID is stored in `~/.depthdrip/config.json` under `contractId`.

---

## Configuration System

Config lives at `~/.depthdrip/config.json` and is read lazily — only loaded when a command actually needs it. The `config` command provides a read-only view.

Priority order (highest to lowest):

1. CLI flags (e.g. `--file`, `--depth`)
2. Environment variables (e.g. `DEPTHDRIP_NETWORK`)
3. `~/.depthdrip/config.json`
4. Built-in defaults

---

## Error Handling Strategy

- All command functions are `async` and wrapped in `try/catch`.
- `ora` spinners are used to indicate progress; `.fail()` is called on error.
- Errors are printed to stderr and the process exits with code 1.
- Stellar transaction failures include the raw result code in the error message.

---

## Adding a New Command

1. Create `src/commands/mycommand.ts` exporting a default async function.
2. Register it in `src/index.ts` using `program.command(...)`.
3. If it needs new utilities, add them to `src/utils/` or `src/stellar/`.
4. Update [README.md](README.md) with flag documentation.
5. Add an integration test in `__tests__/`.

---

See [CONTRIBUTING.md](CONTRIBUTING.md) for development setup and PR guidelines.
