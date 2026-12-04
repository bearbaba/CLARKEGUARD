# CLARKEGUARD v1.0 release scope

The first stable release is a read-only preflight and evidence review toolkit, not a running validator or eligibility certificate.

Use the web workspace to evaluate declared inventory, generate a sealed local report, compare reports and plan remediation. Use CLI for host observations, restricted flat config exports, manifest identity and network probes. Public network probes are anonymous by default. Explicit --use-rpc-key opts in to using the local Conduit API key, never an uploaded browser key.

Acceptance evidence: exact source commit, Windows/Linux tests, browser interactions, public RPC/manifest observation, deployment metadata, production smoke. Results must be checked individually in Actions. Operator inputs are not verified host facts. Digests establish integrity rather than authorship. A WebSocket upgrade does not prove subscriptions or runtime duties. No validator uptime, inference, on-chain stake read or mission eligibility claimed. Full YAML parser and active node monitoring are outside v1 scope.

Reproduce with npm test, npm run build, node scripts/browser-e2e.mjs (Chrome on Linux); add --production for the public website. npm run probe:public runs bounded public network observations.

## Pinned release

Production source: https://github.com/bearbaba/CLARKEGUARD/tree/47fd6d869be49045b2489ca7cf80c1391c918d20 . CI 72/72 Windows and Linux: https://github.com/bearbaba/CLARKEGUARD/actions/runs/47285614247 . Browser regression: https://github.com/bearbaba/CLARKEGUARD/actions/runs/47285614410 . Website https://clarkeguard.vercel.app/ (deployment dpl_FjAR3jHSsjJHkpMUdhdKxT8grbLc). For production parity and fresh public observations, use the V1 release audit workflow. All evidence remains reproducible without a personal validator key.
