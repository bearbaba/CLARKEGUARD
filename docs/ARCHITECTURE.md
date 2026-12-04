# Architecture

Inventory JSON (operator-provided effective configuration and host facts) → fixed Clarke reference profile → deterministic tri-state rules (PASS/FAIL/UNKNOWN, with nonblocking WARN) → integrity-sealed report → drift comparison. Optional local manifest bytes and fixed-endpoint RPC probes provide additional observations.

Trust boundaries: do not load dotenv, wallet files, arbitrary YAML, node passwords or private keys. No free-form input text is copied into reports. The live probe only uses eth_chainId and two eth_getCode calls, rejects redirects, caps response size, validates RPC response IDs and has per-request timeouts. No server or browser exposure. The optional header is passed only to the fixed official RPC origin. The manifest is compared against an independent operator pin, not interpreted as a signed deployment attestation.

Limitations: no complete automatic configuration collection, YAML overrides, WebSocket authentication, real-time stake reads, node operations/uptime or inference checks yet. The official node doctor remains authoritative for actual runtime diagnosis. Missing or unverified facts remain UNKNOWN; critical failures block readiness.

V0.2 adds bounded-purpose local host observations, provenance separation, report shape/verdict validation and an escaped static HTML report. Unobserved hardware/software remains UNKNOWN. No subprocesses, remote execution or credentials collected. Swap is advisory; network label is not deployment identity. Code presence checks reference block and latest, not a guessed creation boundary.

V0.3 adds a fail-closed two-level YAML subset reader and environment override audit. It is not a full YAML interpreter and must not be used to certify complete config files. A separate public RPC job records real endpoint observations, including UNKNOWN on transport failure, with no API key. No official doctor output is parsed or fabricated.

V0.4 browser uses the same portable report validation and canonicalization as Node with WebCrypto, textContent-only rendering and CSP. It never uploads reports. Official manifest observation is a fixed HTTPS fetch without credentials, time and response limits; unsupported shapes are UNKNOWN. Doctor transcript is a local digest only. Mandatory evidence checks cannot be omitted or downgraded to noncritical; runtime cannot be asserted as PASS.
