# Basic Security Checks in CI/CD Pipelines

## Objective

Build a small Node.js Express application and demonstrate basic application security checks in a GitHub Actions CI workflow.

## Technologies used

- Node.js and npm
- Express
- Helmet
- GitHub Actions
- Node.js built-in test runner

## Project structure

```text
Security_Checks_in_CICD_Pipelines/
├── app.js
├── package.json
├── package-lock.json
├── README.md
└── test/
    └── app.test.js
```

The workflow is stored at `.github/workflows/security-checks.yml` in the workspace root.

## Installation

From this project folder, install the locked dependencies:

```sh
npm ci
```

To create or refresh the lockfile when dependencies change, run `npm install`.

## Run the application

```sh
npm start
```

The app listens on port `3000` by default. Set `PORT` to use another port.

## Test the routes

With the server running, use curl from a terminal:

```sh
curl http://localhost:3000/
```

Expected response:

```text
Hello, World! This is a sample Node.js app.
```

Send a JSON object to the POST route:

```sh
curl -X POST http://localhost:3000/data -H "Content-Type: application/json" -d "{\"course\":\"DevOps\",\"lab\":9}"
```

Expected response:

```json
{"message":"Data received successfully.","data":{"course":"DevOps","lab":9}}
```

An empty object, array, primitive value, malformed JSON, or oversized request is rejected with a generic client error. Run the automated route and security-header checks with:

```sh
npm test
```

## Security features

- Helmet sets common HTTP security headers.
- The JSON request body is limited to 10 KB.
- `POST /data` accepts only non-empty JSON objects.
- Invalid requests receive safe error messages; internal error details are not returned.
- `npm run audit` runs `npm audit --audit-level=high`.

## CI/CD workflow

`.github/workflows/security-checks.yml` runs for pushes and pull requests. It sets up Node.js 24 (LTS), installs the lockfile-pinned dependencies using `npm ci`, runs the dependency audit, and executes the application tests.

The audit threshold is **high**: npm exits unsuccessfully if it finds a high- or critical-severity vulnerability, causing the workflow to fail. Review the audit report, update or replace affected dependencies, regenerate `package-lock.json`, and rerun the checks. Moderate and low findings are reported by npm but do not fail this configured threshold.

## Expected output

- `GET /` returns the greeting.
- A valid `POST /data` returns a success message and the submitted object.
- Invalid input returns a generic `400` response.
- Responses include Helmet security headers.
- `npm test` passes and `npm run audit` reports dependency findings or completes successfully according to the configured threshold.
