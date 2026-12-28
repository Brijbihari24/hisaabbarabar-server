# ADR 0004: Authentication Approach (JWT in httpOnly Cookie, bcryptjs)

**Status:** Accepted (10 Dec 2026)

## Context

The application requires email/password authentication (Google login will be added later). The frontend and backend are maintained in separate repositories but will run behind the same domain in production.

## Decision

- A JWT is generated upon login and stored in an `httpOnly` cookie (it cannot be accessed through JavaScript).
- Token expiry is set to 7 days. Refresh tokens will not be implemented in V1.
- Passwords are hashed using `bcryptjs` (pure JavaScript, with no native build dependencies).
- The `passwordHash` and `googleId` fields are nullable to support Google login.

## Consequences

- Reduces the risk of token theft through XSS attacks compared to storing tokens in `localStorage`.
- CSRF protection must be considered when using cookies. `SameSite=Lax` provides a reasonable level of protection.
- Logout requires clearing the authentication cookie. Server-side token revocation will not be implemented in V1.
