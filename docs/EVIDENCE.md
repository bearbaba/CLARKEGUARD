# Evidence index

- [Source history](https://github.com/bearbaba/CLARKEGUARD/commits/main/) — pin the full release commit SHA when submitting.
- [Offline verification workflow](https://github.com/bearbaba/CLARKEGUARD/actions/workflows/ci.yml) — use the run for the exact commit and artifact outputs.
- [Clarke profile](../profile/clarke.json) — dated reference with upstream sources, not a guarantee of current parameters.
- [Tests](../test/core.test.mjs) — local synthetic and mocked transport coverage.
- Public live verification is recorded below; validator runtime remains unverified. No validator uptime, active status, mission eligibility, or paid points claimed.

Official references: https://docs.genlayer.com/validators/setup-guide ; https://docs.genlayer.com/validators/system-requirements ; https://docs.genlayer.com/developers/networks ; https://docs.genlayer.com/validators/changelog ; https://docs.genlayer.com/developers/staking-guide .

V0.1 immutable source: https://github.com/bearbaba/CLARKEGUARD/tree/2f3759ea6eb9d16c92634cef5dd6e96b0eaf757b ; CI https://github.com/bearbaba/CLARKEGUARD/actions/runs/47252509303 . V0.2 adds host observations and HTML artifacts. Operator Windows transcript is self-reported, not independent live-chain evidence.

V0.2 immutable source: https://github.com/bearbaba/CLARKEGUARD/tree/32c472d2919d9b7481750d4641686e6d09255f48 ; CI https://github.com/bearbaba/CLARKEGUARD/actions/runs/47253208817 . V0.3 public RPC workflow: https://github.com/bearbaba/CLARKEGUARD/actions/workflows/public-rpc.yml . Actual network result is in the report, not inferred from CI success.

## Public RPC observation (2026-12-04 UTC)

Source commit `2f8f59bffec2e87c0fc05b2c05d87a21174bc032`. [Run 47273279993](https://github.com/bearbaba/CLARKEGUARD/actions/runs/47273279993), completed 05:21 UTC. Job log recorded chain PASS, deployment PASS, overall INCOMPLETE, report SHA-256 `33f90ea5a4c669acb33cb0fc0e10f70b941d64150aa18ce4c3c074531e284037`. Public artifact ID 15811288820. This verifies the public endpoint's chain ID and code presence checks only, not validator uptime or authenticated WebSocket.

V0.3.1 fixed Windows fixture line endings: https://github.com/bearbaba/CLARKEGUARD/tree/225a609bcf04152b1ee83d25ea573fcd2ac9dc52 ; final 39/39 on both platforms: https://github.com/bearbaba/CLARKEGUARD/actions/runs/47273413856 . V0.4 adds official manifest observation and browser evidence review. Only the exact run's individual statuses establish results.

## V0.4 release observations — 2026-12-04

- Exact source: https://github.com/bearbaba/CLARKEGUARD/tree/2906a1c1bc08896a11eda00a5aee10c8670437cb
- Offline verification: https://github.com/bearbaba/CLARKEGUARD/actions/runs/47274165122 — 52/52 on Windows and Linux, zero failures, static build successful.
- Public RPC and manifest: https://github.com/bearbaba/CLARKEGUARD/actions/runs/47274165080 — 05:29 UTC, chain PASS, deployment PASS, official manifest identity PASS, overall INCOMPLETE. Observed manifest SHA-256 `9cf4a4b4e1914e65bbc872e534f7188a3e15c72813a33c1309c451d516da5fe5`; report SHA-256 `bfe6d04b6a18b433df373e301c7aa8e4428b315a368e15ef817a665daf79a76b`.
- Vercel production deployment `dpl_8yALe7W7T8SwiiBLvNmzZpvNSx7c`, READY; source SHA matches release above. Public alias https://clarkeguard.vercel.app/ . Build log 52/52 pass. Production smoke workflow: https://github.com/bearbaba/CLARKEGUARD/actions/workflows/web-smoke.yml . Inspect run result separately.

No authenticated WebSocket or actual node runtime check has been executed. Official manifest identity and exact-byte hash are not a full protocol attestation. No user machine measurements or validator mission eligibility implied.

V0.4 production HTTP and headless Chrome smoke: https://github.com/bearbaba/CLARKEGUARD/actions/runs/47274500164 (PASS). V0.4 final Windows/Linux CI: https://github.com/bearbaba/CLARKEGUARD/actions/runs/47274500214 (52/52 on both). V0.5 adds explicit anonymous versus keyed WebSocket upgrade observations; no key supplied in public CI.

## V0.5 public observation

Source `d4cef04a070fdea4a40be1f9bde6619e8d34d67f`; [run 47275283074](https://github.com/bearbaba/CLARKEGUARD/actions/runs/47275283074), 2026-12-04 05:37 UTC: HTTP chain PASS, deployment PASS, official manifest identity PASS; anonymous WebSocket ACCESS_DENIED, keyed handshake UNKNOWN. Report SHA-256 `69b5567bef54ea37610039fe5b3eaf320ddbe3c4046ab8bcd34551cb9eb4907f`. No Conduit API key was used. Browser interaction regression is recorded separately in Actions.

V0.5 final CI: https://github.com/bearbaba/CLARKEGUARD/actions/runs/47275440880 (63/63 on both), browser interaction PASS https://github.com/bearbaba/CLARKEGUARD/actions/runs/47275440841 ; production deployment `dpl_67V1RdJgRi8aKMWPvwukR4CY1kSJ` READY at SHA `75b15b27de43f7e90231477d7bb92794f5380446`. V1.0 adds guided local inventory and credential opt-in; inspect exact CI and deployment results.

## V1.0 release, 2026-12-04

- [Deployed immutable source](https://github.com/bearbaba/CLARKEGUARD/tree/47fd6d869be49045b2489ca7cf80c1391c918d20)
- [Windows/Linux regression](https://github.com/bearbaba/CLARKEGUARD/actions/runs/47285614247): 72/72 on each OS, zero failures.
- [Browser interaction regression](https://github.com/bearbaba/CLARKEGUARD/actions/runs/47285614410): PASS, including guided inventory and export contents.
- Vercel production deployment `dpl_FjAR3jHSsjJHkpMUdhdKxT8grbLc` READY, pinned to the above source, public alias https://clarkeguard.vercel.app/.
- [Release audit](https://github.com/bearbaba/CLARKEGUARD/actions/workflows/release-audit.yml): separate production asset parity, browser interaction and public network report; verify actual individual results.

V1.0 is stable within the explicitly declared read-only preflight scope. It does not establish eligibility for validator rewards.
