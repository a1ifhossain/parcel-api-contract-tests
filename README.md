# Parcel intake API contract tests
Run `node --test api.test.mjs` with Node.js 22+ from this directory. No packages or external service are required. Each test starts the included in-memory HTTP API on a fresh loopback port.

| Operation | Contract |
|---|---|
| POST /parcels with JSON {"id":"P-0042"} | 201, initial status received |
| GET /parcels/P-0042 after creation | 200, JSON matching the created record |
| Two concurrent creations with one ID | One 201 and one 409 |
| Malformed JSON, invalid ID, unsupported media | 400, 422, 415 respectively, with distinct error bodies |
| Unknown parcel | 404 with a JSON error |

For manual inspection run `node server.mjs` and access port 3100 on localhost. Restarting clears the records. The automated run prints TAP results and exits nonzero on a contract failure.

## Recorded run

All six cases passed, including concurrent duplicate registration. [View the test output](evidence/run.txt).
