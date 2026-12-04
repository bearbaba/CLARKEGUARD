# Test report

The regression suite covers pending/complete inventory, shared-chain mismatch, genesis and label, version bounds, malformed input, exact stake boundary, secret omission, wallet separation, manifest integrity, canonical digest, report drift and mock RPC envelope/transport/deployment checks.

Execution evidence is the GitHub Actions run for the exact commit, not this document. The suite uses mock RPC responses; it does not prove live network operation. Real Clarke RPC, authenticated WebSocket, node duties and inference are not established by offline tests. See the Actions artifacts for synthetic report output.

V0.1 operator-provided transcript: 18 passed, zero failed, 167.5641 ms; fixture BLOCKED and digest verification true. V0.2 adds eight regression cases and separate actual CI host collection. Consult the exact V0.2 run for results.

V0.3 adds 12 configuration regression tests and a separate public RPC observation workflow. Inspect exact commit CI and artifact evidence; network checks can remain UNKNOWN without failing report generation.

V0.3 initial CI: Ubuntu 38/38, Windows 35/38; three test fixture mutations assumed LF while Windows checkout used CRLF. V0.3.1 normalizes fixture line endings and adds explicit CRLF parity coverage. The original failed run is preserved: https://github.com/bearbaba/CLARKEGUARD/actions/runs/47273280027 . Check the V0.3.1 run for final results.

V0.4 adds 13 regression cases covering shared browser/Node integrity, mandatory check omission, forged runtime, criticality downgrade, drift provenance, manifest identity, bounded fixed fetch and doctor evidence. Exact results are in CI. No live WebSocket or node duties tests are claimed.

V0.4 final run 47274165122: 52 passed, 0 failed on each OS; Vercel production build also 52 passed. Live public RPC and official manifest observation run 47274165080: chain, code presence and manifest identity PASS; overall INCOMPLETE. Production smoke has its own run, which must be inspected before claiming browser verification.

V0.5 adds 11 tests for TLS upgrade response validation, denied/redirect/error/timeout behavior, credential redaction, anonymous/keyed separation, runtime guard and remediation ordering. Inspect the exact CI run for executed results.

V0.5 public WebSocket denied anonymous access as documented; authenticated access remains untested. Browser interaction regression is separate from the Node test suite and must be checked independently.

V1.0 adds nine regression cases for shared evaluation, browser/Node seal parity, unknown defaults, typed inputs, secret omission, malformed manifest pin and credential opt-in. Browser regression includes guided inventory and JSON export. Production E2E separately labeled.

V1.0 source 47fd6d869be49045b2489ca7cf80c1391c918d20: 72 tests passed on each OS and local browser interaction suite PASS. Release audit separately compares all production asset bytes against local build and exercises live HTTPS UI; consult its logs.
