# CLARKEGUARD

**Evidence-first validator readiness and configuration drift diagnostics for GenLayer Clarke.**

An independent, dependency-free Node.js CLI that catches incorrect deployment identity, missing prerequisites and unverified assumptions before an operator attempts to run a validator. It complements the official `genlayernode doctor`, not replaces it. No transactions, keys, deployments, restarts or paid inference calls.

## Quick start (Node.js 22+)

```bash
git clone https://github.com/bearbaba/CLARKEGUARD.git
cd CLARKEGUARD
npm test
node cli.mjs doctor --input fixtures/pending.json --out readiness.json
node cli.mjs verify readiness.json
node cli.mjs doctor --input fixtures/ready-inventory.json --out readiness-ready.json
node cli.mjs diff readiness.json readiness-ready.json
```

The synthetic pending case intentionally exits 2 (BLOCKED); the second exits 1 (INCOMPLETE). No testnet activity is implied by these fixtures.

For your own inventory, copy the fixture to a private local file, remove the fixture flag, and replace the fields with effective config/host facts. Omit unknowns; never paste keys or passwords. Supply the trusted manifest hash obtained independently and its local file to inspect bytes. Optionally use `--live` to make three bounded, read-only RPC calls to the documented Clarke chain endpoint; credentials are taken only from the official RPC key environment variable and never included in reports. Output files are created exclusively, not overwritten.

```bash
node cli.mjs doctor --input private-inventory.json --manifest configs/node/protocol-manifest.json --live --out readiness-live.json
```

Clarke shares chain 4221 with Bradbury; chain ID alone is insufficient. The profile pins the documented AddressManager and deployment block; live RPC checks code at that block and the preceding one. A manifest hash match is not a semantic check or official signature. Hardware numbers, configured credentials and stake are operator assertions; network policy may change. A valid report digest detects accidental changes, not falsification by its author.

Exit codes: 0 preflight pass (reserved; runtime checks currently remain unknown), 1 incomplete, 2 blocked or invalid digest, 3 invalid CLI input. Never infer active validator eligibility or uptime from this tool.

See [architecture](docs/ARCHITECTURE.md), [novelty](docs/NOVELTY.md), [reproduction](docs/REPRODUCIBILITY.md), [test report](docs/TEST_REPORT.md) and [evidence](docs/EVIDENCE.md).
