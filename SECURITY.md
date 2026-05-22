# Security Policy — DevBot Hub

## Authentication Model

DevBot Hub uses **Bearer JWT authentication**. All protected API endpoints require:

```
Authorization: Bearer <token>
```

Tokens are:

- Signed with `HS256` using a secret in `JWT_SECRET`
- Valid for `JWT_EXPIRES_IN` (default 7 days)
- Stored client-side in `localStorage` via Zustand persist middleware

---

## CSRF — Why It Does Not Apply (Current Architecture)

**CSRF (Cross-Site Request Forgery)** attacks exploit the browser's automatic attachment of cookies to requests. Because DevBot Hub does **not** use cookies for authentication, CSRF is not a relevant attack vector.

Bearer tokens in `Authorization` headers are **never sent automatically** by browsers. A malicious third-party site cannot include your users' tokens in forged requests — the attacker cannot read `localStorage` from a different origin (same-origin policy).

### What Would Change If We Migrated to Cookie Auth

If auth were ever migrated to `HttpOnly` cookies (which is recommended for improved security against XSS):

1. **Set `SameSite=Strict`** on the session cookie. This prevents the browser from sending the cookie on cross-site navigated requests, blocking the majority of CSRF vectors.
2. **Add synchronizer CSRF tokens** — a unique secret per session, embedded in HTML forms or a custom `X-CSRF-Token` header, verified server-side on all state-mutating requests (`POST`, `PATCH`, `DELETE`).
3. **Integrate with Next.js** — use the `csrf` or `oslo` package in API route handlers or middleware.

---

## Rate Limiting

| Layer      | Limit           | Window | Applies To                                 |
| ---------- | --------------- | ------ | ------------------------------------------ |
| Global API | 100 requests    | 15 min | All `/api/*` routes                        |
| Auth       | **10 attempts** | 15 min | `/api/auth/login` and `/api/auth/register` |

The tight auth limiter prevents brute-force credential stuffing. Limits are enforced by `express-rate-limit` with RFC-compliant `RateLimit-*` standard headers.

---

## XSS Mitigations

| Surface                                      | Mitigation                                                                        |
| -------------------------------------------- | --------------------------------------------------------------------------------- |
| AI-generated markdown in `BotAnswerCard`     | `rehype-sanitize` + `disallowedElements: ['script', 'iframe', 'object', 'embed']` |
| User question bodies in `QuestionDetailPage` | Same `rehype-sanitize` pipeline                                                   |
| Error messages rendered from API             | Displayed as React text nodes (not `dangerouslySetInnerHTML`)                     |

**Note:** `localStorage` is accessible to any JavaScript running on the page origin. If an XSS vulnerability were exploited, an attacker could steal the JWT. Cookie-based auth with `HttpOnly` would mitigate this.

---

## Input Validation

Server-side Zod schemas enforce:

| Endpoint              | Schema                                                                       |
| --------------------- | ---------------------------------------------------------------------------- |
| `POST /api/questions` | `title` (5–300 chars), `content` (10–10 000 chars), `tags` (1–5 items)       |
| `POST /api/answers`   | `body` (10–20 000 chars), `question` (24-char MongoDB ObjectId)              |
| `POST /api/votes`     | `targetType` whitelist (`question`\|`answer`), `value` whitelist (`-1`\|`1`) |

Validation failures return `400` with structured errors:

```json
{
  "errors": [
    { "field": "content", "message": "Content must be at least 10 characters" }
  ]
}
```

---

## Environment Variables

Never commit `.env`. Use `.env.example` as a template. Sensitive keys: `JWT_SECRET`, `MONGODB_URI`, AI provider keys.

## Reporting a Vulnerability

Please open a private GitHub Security Advisory or email the maintainer directly. Do not open public issues for security vulnerabilities.
