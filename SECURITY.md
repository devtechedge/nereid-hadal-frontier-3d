# Security

## Scope

NEREID is a static, client-side experience. It has no server, no database, no accounts, no authentication, no payments and no required environment variables. The browser downloads the app and renders the scene locally.

## Threat model

| Area | Assessment |
|------|------------|
| Authentication | None. There is no login, no session and no role-gated route. |
| Authorisation | Not applicable. Every visitor has the same access to the same public scene. |
| XSS | React escapes text by default. The only inline script is a fixed, hard-coded boot snippet that reads a local theme preference; it interpolates no user input. |
| Injection | No SQL, no shell commands, no template rendering from user input and no server-side request handling. |
| CORS and network | The core experience makes no cross-origin requests. No telemetry, analytics or third-party asset hosts are used. |
| Secrets | No API keys, tokens or credentials exist in the repository or at runtime. The deployment does not require environment variables. |
| Payments | None. |
| Data handling | No form data, personal data or usage data is collected or stored on a server. The theme choice is kept in the browser's local storage. |
| WebGL | A failed or absent WebGL context is handled by a fallback screen. A driver failure cannot affect any server because there is none. |

## Residual risk

The app depends on npm packages that execute in the browser. Supply-chain risk is reduced by the committed lockfile, reproducible `npm ci` in CI, a clean `npm audit --omit=dev`, and weekly dependency updates with major versions ignored.

## Reporting

Report a security issue privately through GitHub's private vulnerability reporting on this repository. Do not open a public issue for a vulnerability.

Supported versions: the latest release on `main`.
