# Security Policy

## Supported Versions

| Version | Supported |
|---------|-----------|
| `0.x`   | ✅ Active development |

---

## Reporting a Vulnerability

**Please do not open a public GitHub issue for security vulnerabilities.**

To report a security issue, email us at **security@depthdrip.dev** (or open a [GitHub private security advisory](https://github.com/DepthDrip/Depthdrip-Cli/security/advisories/new)).

Include:

- A description of the vulnerability and its potential impact
- Steps to reproduce
- Any suggested fix or mitigation

We will acknowledge your report within **48 hours** and aim to release a patch within **7 days** for critical issues.

---

## Security Considerations

### Private Keys

- DepthDrip reads your Stellar keypair from a local file (`--keypair`).
- Keys are **never** logged, stored in `~/.depthdrip/config.json`, or transmitted anywhere other than the Stellar network.
- Use a dedicated keypair for DepthDrip, not your primary wallet key.
- Restrict file permissions on your keypair: `chmod 600 ~/.depthdrip/keypair.json`

### On-Chain Registry

- The Soroban registry contract is append-only per registrant — only the keypair that registered a package can update its address.
- Read access is public and trustless.

### Network Selection

- By default, DepthDrip operates on **testnet**. Set `"network": "mainnet"` in config or pass `DEPTHDRIP_NETWORK=mainnet` only when you intend to move real funds.

### Dependency Supply Chain

- Dependencies are pinned in `package-lock.json`.
- We run `npm audit` as part of CI.
- If you discover a malicious or compromised dependency, please report it here as well as to the relevant registry.

---

## Responsible Disclosure

We follow a **90-day responsible disclosure** policy. If a fix isn't available within 90 days of your report and you choose to disclose publicly, we ask that you give us advance notice so we can coordinate messaging.

Thank you for helping keep DepthDrip and its users safe.
