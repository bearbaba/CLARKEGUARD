# CLARKEGUARD

**Evidence-first validator readiness and configuration drift diagnostics for GenLayer Clarke.**

An independent, dependency-free Node.js CLI that catches incorrect deployment identity, missing prerequisites and unverified assumptions before an operator attempts to run a validator. It complements the official `genlayernode doctor`, not replaces it. No transactions, keys, deployments, restarts or paid inference calls.

## Public evidence workspace

**[clarkeguard.vercel.app](https://clarkeguard.vercel.app/)** — production web workspace. Default scenario is synthetic. The live public RPC and official manifest observation is a separate [CI report](https://github.com/bearbaba/CLARKEGUARD/actions/runs/47274165080). The deployed source is [commit 2906a1c](https://github.com/bearbaba/CLARKEGUARD/tree/2906a1c1bc08896a11eda00a5aee10c8670437cb).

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

For your own inventory, copy the fixture to a private local file, remove the fixture flag, and replace the fields with effective config/host facts. Omit unknowns; never paste keys or passwords. Supply the trusted manifest hash obtained independently and its local file to inspect bytes. Optionally use `--live` to make three bounded, read-only RPC calls to the documented Clarke chain endpoint; credentials are used only with explicit --use-rpc-key, from the official RPC key environment variable and never included in reports. Output files are created exclusively, not overwritten.

```bash
node cli.mjs doctor --input private-inventory.json --manifest configs/node/protocol-manifest.json --live --out readiness-live.json
```

Clarke shares chain 4221 with Bradbury; chain ID alone is insufficient. The profile pins the documented AddressManager and deployment block; live RPC checks code at that block and latest. A manifest hash match is not a semantic check or official signature. Hardware numbers, configured credentials and stake are operator assertions; network policy may change. A valid report digest detects accidental changes, not falsification by its author.

Exit codes: 0 preflight pass (reserved; runtime checks currently remain unknown), 1 incomplete, 2 blocked or invalid digest, 3 invalid CLI input. Never infer active validator eligibility or uptime from this tool.

See [architecture](docs/ARCHITECTURE.md), [novelty](docs/NOVELTY.md), [reproduction](docs/REPRODUCIBILITY.md), [test report](docs/TEST_REPORT.md) and [evidence](docs/EVIDENCE.md).

## V0.2 — host observations and HTML report

`--collect-host .` observes OS, architecture, RAM, logical CPUs, free filesystem space and Linux CPU topology/swap on the executing host. Container-visible hardware may differ from the physical server. Unknown fields are not guessed. `--html report.html` exports a standalone script-free report. CI artifacts contain separate synthetic and actual runner reports. 128 GiB swap is advisory; network label is not consensus identity. See upstream system requirements. Code presence at the configured address is only a deployment sanity check, not an attestation.

The operator reported a separate Windows V0.1.0 run with 18/18 tests passing and a valid synthetic fixture report digest `66a644b646a0a79bd6a6c322bbaf199a5e18d4d486cb678ddf836d17863d962c`; it does not measure the operator's physical hardware or prove uptime.

## V0.3 — configuration override audit and public RPC evidence

`--config fixtures/clarke-flat.yaml` supports a deliberately restricted flat, two-level YAML mapping export (not arbitrary node YAML). Unsupported nested, alias, flow or duplicate forms fail closed. Use a sanitized export of the supported fields, not a complete node configuration. The effective process environment only overrides keys that already exist in the input, following the documented GenLayer rule. A key-file declaration is not read. No secret is printed. Example: `node cli.mjs doctor --input fixtures/empty-inventory.json --config fixtures/clarke-flat.yaml --out readiness-config.json` (sample configuration, not a real node observation). For genuine config evidence provide an actual sanitized export and matching environment; do not infer full node config validity from a subset. `npm run probe:public` makes the same bounded public RPC observations without credentials; the separate Actions workflow stores the result even when the endpoint is unavailable. CI success only proves the report was produced and verified, not that RPC checks passed.

## V0.4 — evidence workspace

`npm run build` generates a static browser workspace in `public/`, including two explicitly synthetic reports. Host it over HTTPS or serve on localhost. Load a JSON report, verify its digest and required checks locally, filter statuses, compare two reports from the same reference profile. No report upload, wallet, database, analytics or API key. The browser and CLI share the canonicalization and report shape logic. Integrity does not establish the truth of the input.

`--official-manifest` fetches the official Clarke manifest with bounded HTTPS and checks its chain/registry identity when the supported shape is present. With `--manifest path` it compares exact bytes; formatting changes can cause mismatch. This is not a signature or full on-chain ABI/contract validation. `--doctor-transcript path` records only SHA-256 of a user-supplied transcript; it does not run doctor or assert success. Run the official doctor separately on a real node with appropriate inference permissions. Authenticated WebSocket and validator runtime remain NOT TESTED.

## V0.5 — handshake diagnostics and prioritized remediation

`--ws-handshake` performs one TLS WebSocket upgrade against the documented fixed endpoint. With explicit --use-rpc-key, a Conduit API key supplied via `GENLAYERNODE_ROLLUP_GENLAYERCHAINRPCKEY` is sent only in the documented X-AccessKey header. Without it the observation is explicitly anonymous. No frames, subscription, transactions, redirects, or response bodies. An accepted upgrade is not proof of subscriptions, node runtime or key authorization beyond this handshake. `node cli.mjs plan report.json` produces read-only remediation steps. The browser presents the same plan locally. Public CI probes without credentials.

Browser interaction regression uses the built static workspace on localhost and headless Chrome with Node's built-in WebSocket/CDP client. It exercises scenario selection, filtering, remediation, report comparison, tamper rejection and local file import. It does not use a validator credential.

## V1.0 — stable preflight scope

[Exact V1.0 deployed source](https://github.com/bearbaba/CLARKEGUARD/tree/47fd6d869be49045b2489ca7cf80c1391c918d20) · [Windows/Linux CI](https://github.com/bearbaba/CLARKEGUARD/actions/runs/47285614247) · [Browser interaction CI](https://github.com/bearbaba/CLARKEGUARD/actions/runs/47285614410). The previous V0.4 link documents historical release evidence.

Generate a private guided inventory report in the browser without Node.js or a wallet. Inputs are declarations, not automatic host measurements; blank fields remain UNKNOWN. Browser and CLI share one evaluator. Download a digest-sealed JSON report and compare it with another. Network probes are anonymous by default; opt into your own API key using `--use-rpc-key` only on a trusted local machine. See [release handoff](docs/RELEASE.md) for scope and limitations.
