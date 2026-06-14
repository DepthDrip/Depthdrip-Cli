# Changelog

All notable changes to DepthDrip will be documented here.

This project follows [Semantic Versioning](https://semver.org/) and [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) conventions.

---

## [Unreleased]

### Added
- `simulate` command with `--output tree`, `table`, and `json` modes
- `fund` command scaffold with `--dry-run` support
- `register` command for on-chain Soroban registry writes
- `lookup` command to resolve a single package address
- `graph` command to render the dependency tree
- `config` command to view `~/.depthdrip/config.json`
- npm (`package.json`) and Cargo (`Cargo.toml`) manifest parsers
- ASCII tree renderer (`renderTree`) in `src/utils/tree.ts`
- `cli-table3` table formatter in `src/utils/format.ts`
- Soroban contract batch lookup scaffold (`src/stellar/contract.ts`)
- Stellar Path Payment scaffold (`src/stellar/payment.ts`)

### Fixed
- Circular structure JSON error in `simulate` caused by `d3-hierarchy` `Node` objects with `parent` back-references — replaced with a plain `TreeNode` type

### Changed
- `moduleResolution` in `tsconfig.json` updated from deprecated `"node"` to `"node10"`

---

## [0.1.0] — Initial scaffold

- Project scaffolded with TypeScript, Commander.js, ora, chalk, cli-table3
- CI workflow added (GitHub Actions)
- MIT license
