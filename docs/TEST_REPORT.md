# Test report

The regression suite covers pending/complete inventory, shared-chain mismatch, genesis and label, version bounds, malformed input, exact stake boundary, secret omission, wallet separation, manifest integrity, canonical digest, report drift and mock RPC envelope/transport/deployment checks.

Execution evidence is the GitHub Actions run for the exact commit, not this document. The suite uses mock RPC responses; it does not prove live network operation. Real Clarke RPC, authenticated WebSocket, node duties and inference are not established by offline tests. See the Actions artifacts for synthetic report output.
