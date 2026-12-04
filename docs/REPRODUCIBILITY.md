# Reproduce

Node.js 22+, no dependencies. Run npm test; then use the two synthetic fixtures and commands in README. CI tests Windows and Linux and preserves generated fixture reports. Check the exact workflow SHA and job results before counting tests as executed.

For a real machine, inventory values must describe the effective configuration after overrides, not just defaults. Record the current official CLI epoch minimum and self-stake as decimal strings; these remain operator-provided observations. Verify trusted manifest hash independently of the file under test. Run official node doctor and record only sanitized findings separately. Live RPC is optional and must be labeled separately from local fixtures. If historical state is not served, the deployment check is UNKNOWN. Do not publish raw config, secrets or operator credentials.

To collect the executing host only, use `node cli.mjs doctor --input fixtures/empty-inventory.json --collect-host . --out readiness-host.json --html readiness-host.html`. This is executed automatically on Windows and Linux CI. CI hardware is not the operator's machine. Reports contain no raw hostname, account, or credentials.

Use the flat synthetic YAML example to test overrides; never publish a real config. Public RPC workflow runs without credentials; inspect individual report check statuses rather than the workflow status alone. Official upstream rules: https://docs.genlayer.com/validators/setup-guide .

Run `npm test` and `npm run build`; CI artifacts include public/ with the web workspace. Serve the directory via HTTPS or localhost for WebCrypto. Both examples are synthetic. `--official-manifest --manifest /path/to/manifest` compares local bytes to the official observed reference. `--doctor-transcript /path/to/sanitized-output` hashes the transcript without printing contents. No full doctor execution or runtime attestation is claimed.
