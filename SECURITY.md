# Security Policy

> **Related documents:** [Known Limitations](docs/project/KNOWN_LIMITATIONS.md#6-security-general) · [API Documentation](docs/api/API_DOCUMENTATION.md) · [Future Scope](docs/project/FUTURE_SCOPE.md)

## Project Status

Smart Sentinel is an **academic prototype**. It is designed to run on a single local computer for demonstration and learning. It is **not production-ready** and should not be exposed to the public internet or used with real personal data in its current form.

## Supported Versions

| Version | Supported |
|---|---|
| `main` branch (prototype) | Security issues are documented; fixes are planned but not guaranteed |

## Known Security Limitations

These risks are described at category level so that users can make informed decisions. Step-by-step misuse details are intentionally not published.

| Area | Risk | Status |
|---|---|---|
| Server-side authorization | Several routes intended for administrators or for the face kiosk do not yet verify authentication or role on the server. The "Enforced in code" column in the [API Documentation](docs/api/API_DOCUMENTATION.md) shows the current state of each route | Known; fix planned (highest priority) |
| Account roles | Role assignment during registration is not restricted on the server | Known; fix planned |
| Sensitive fields in responses | Some internal endpoints return more user data than necessary | Known; fix planned |
| Legacy password handling | Login still contains a migration path for old plaintext passwords | Known; removal planned |
| Firebase Realtime Database rules | No rules are stored in this repository, and the browser apps write without signing in. The rules used in any deployment are **unverified** | Must be reviewed by whoever deploys the project |
| Face-server photo endpoints | Student photos and metadata are served without authentication | Known; fix planned |
| Token storage | JWTs are stored in browser `localStorage` | Known; HTTP-only cookies recommended |
| Cross-origin requests | CORS allows all origins on both servers | Known; restriction planned |
| Rate limiting | No rate limiting on login or other routes | Known |
| Face spoofing | No liveness detection in face recognition | Known; future work |
| Repository history | Earlier commits contain development configuration and sample data. **This information has not been removed from the Git history**, and later commits do not erase it. Anyone reusing this project should create their own credentials and must not reuse values found in history | Known; history intentionally not rewritten |

## Recommendations for Anyone Running This Project

1. Run all services on a **trusted local network** only.
2. Use your **own** Firebase project, MongoDB database, service account and Wi-Fi details. Keep them in `.env` files or git-ignored headers, never in source code.
3. Write and apply **Firebase Realtime Database security rules** before connecting real devices.
4. Use a long random `JWT_SECRET`.
5. Do not run the seed scripts on a database that contains real data.
6. Use test accounts with fictional data for demonstrations.

## Planned Fixes

The prioritised plan is in [Future Scope](docs/project/FUTURE_SCOPE.md#1-priority-roadmap). Security items (authorization middleware on every protected route, Firebase rules, restricted CORS, removal of legacy password handling) are at the top of the list.

## Reporting a Vulnerability

Please **do not** open a public issue containing exploit details, credentials or personal data.

- If GitHub private vulnerability reporting is enabled for this repository, use the **Security → Report a vulnerability** option.
- Otherwise, open an issue that describes the affected area in general terms and asks the maintainer for a private contact method.

Reports will be acknowledged on a best-effort basis, because this is an academic project.
