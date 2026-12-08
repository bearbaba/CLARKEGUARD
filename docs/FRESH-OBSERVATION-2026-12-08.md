# Fresh public observation — 2026-12-08

Independent read-only re-observation of the Clarke public surface, run
2026-12-08 09:47–09:52 (Asia/Ho_Chi_Minh) for the GenLayer Validator
Track submission package. Every value below can be re-checked with the
commands shown; no credentials, wallet, or transactions were used.

## 1. Clarke base-chain RPC (documented public endpoint)

Endpoint: `https://rpc.testnet-chain.genlayer.com/` (profile
`profile/clarke.json`, id `clarke-docs-2026-12-04-r2`).

| Check | Command (JSON-RPC) | Observed 2026-12-08 | Expected | Result |
|---|---|---|---|---|
| Chain ID | `eth_chainId` | `0x107d` = 4221 | 4221 | PASS |
| Block height | `eth_blockNumber` | `0xdbc95` = 900757 | advancing | PASS (live) |
| AddressManager code, latest | `eth_getCode` `0xA79dA7c238905fD0F10298cD579B0733ad1B1d0E` @ `latest` | non-empty bytecode `0x6080604052...` | code present | PASS |
| AddressManager code, deployment block | `eth_getCode` same address @ `0xae404` (713692) | identical bytecode prefix | code present at pinned genesis/deployment block | PASS |

Clarke shares chain ID 4221 with Bradbury, so chain ID alone is not
identity; the pinned AddressManager code check at both the deployment
block and latest is the deployment sanity check. Code presence is not
an attestation of validator runtime, sync, or eligibility.

## 2. Official Clarke protocol manifest

Fetched 2026-12-08 09:51 +07 from
`https://docs.genlayer.com/validators/clarke.protocol-manifest.json`
(HTTP 200, 10456 bytes).

- SHA-256: `9cf4a4b4e1914e65bbc872e534f7188a3e15c72813a33c1309c451d516da5fe5`
- `chainId`: 4221
- `registry`: `0xA79dA7c238905fD0F10298cD579B0733ad1B1d0E`
- Identity vs pinned profile: PASS (chainId and registry both match).

The SHA-256 is byte-identical to the manifest hash recorded in the
V0.4 observation (docs/EVIDENCE.md, run 47274165080), so the official
manifest bytes did not drift between 2026-12-04 and 2026-12-08. A hash
match is integrity evidence, not an official signature.

## 3. Reproducible config-drift cases (profile rules)

These are the exact decision rules the CLI evaluates; inputs are
declarations, outputs follow `profile/clarke.json` and
docs/TEST_REPORT.md coverage (exact stake boundary, shared-chain
mismatch, genesis/label checks).

| Case | Declared input | Rule | Expected decision |
|---|---|---|---|
| D1 stake boundary, below | self-stake 41999 GEN | minStakeGEN 42000 | BLOCKED (below active-set minimum) |
| D2 stake boundary, exact | self-stake 42000 GEN | minStakeGEN 42000 | stake check PASS; overall still INCOMPLETE until runtime checks are known |
| D3 shared-chain drift | chainId 4221, registry ≠ pinned AddressManager | registry must equal `0xA79dA7c238905fD0F10298cD579B0733ad1B1d0E` | FAIL (chain ID alone insufficient; wrong deployment identity) |
| D4 manifest drift | manifest bytes ≠ pinned SHA-256 `9cf4a4b4...` | exact-byte comparison when a trusted hash is supplied | FAIL (drift detected; formatting changes also mismatch) |

Reproduce D1–D4 with the CLI fixtures and `npm test` (72 regression
cases on Windows/Linux, CI run 47285614247 at source
`47fd6d869be49045b2489ca7cf80c1391c918d20`). The synthetic pending
fixture exits 2 (BLOCKED) by design; exit codes never imply active
validator eligibility.

## 4. CI and web evidence re-verified 2026-12-08

- Regression CI run 47285614247: conclusion `success`, jobs
  `regression (ubuntu-latest)` and `regression (windows-latest)` both
  success (GitHub API, re-read 2026-12-08). 72/72 tests per OS per
  docs/TEST_REPORT.md for source `47fd6d8`.
- Browser interaction CI run 47285614410: Status Success.
- Production workspace https://clarkeguard.vercel.app/ : live,
  HTTP 200, readiness workspace rendering (re-read 2026-12-08).

## Scope honesty

This observation verifies public chain identity, deployment code
presence, and official manifest integrity on 2026-12-08. It does not
verify authenticated WebSocket access, node sync, validator duties,
inference, uptime, or reward eligibility. Operator-declared inventory
values remain assertions; report digests detect accidental changes,
not falsification by their author.
