# ZONE APP Authentication API

Initial backend foundation for the Power Zone Studio client portal.

## Stack
- Python 3.12+
- FastAPI
- PostgreSQL
- SQLAlchemy 2
- Alembic migrations
- Argon2 password hashing
- Short-lived signed access cookies and rotating opaque refresh sessions

## Endpoints
- GET /health — deployment health check
- POST /api/v1/auth/login — authenticate using email/password
- GET /api/v1/auth/me — current signed-in account
- POST /api/v1/auth/refresh — rotate refresh session
- POST /api/v1/auth/logout — revoke session and clear cookies
- POST /api/v1/auth/password/forgot — non-enumerating password-reset request
- POST /api/v1/auth/password/reset — consume reset token and revoke sessions

Public self-registration is intentionally disabled. Accounts are created by studio staff using the protected operator command.

## Local setup
1. Create a PostgreSQL database.
2. Create a virtual environment and install dependencies:
   `python -m venv .venv`
   `source .venv/bin/activate`
   `pip install -r requirements.txt`
3. Copy `.env.example` to `.env`, then set a random JWT_SECRET and DATABASE_URL.
4. Run migrations: `alembic upgrade head`
5. Create the first admin: `python -m app.cli.create_client` and select role `admin`.
6. Start API: `uvicorn app.main:app --reload`

## Production configuration
Set these environment variables in the API service:
- DATABASE_URL — Render internal PostgreSQL URL, not the external URL
- JWT_SECRET — random secret of at least 32 bytes
- FRONTEND_ORIGINS — exact deployed frontend origin(s), comma-separated
- COOKIE_SECURE=true
- COOKIE_SAMESITE=none (frontend and API are on different Render origins)
- APP_ENV=production

Run `alembic upgrade head` before starting the web process. Bind to `0.0.0.0:$PORT`.

## Security notes / rollout gates
- Passwords are Argon2-hashed; raw passwords are never stored.
- Refresh tokens are random, stored only as SHA-256 hashes, rotated on refresh and revocable.
- Cookies are HttpOnly and Secure in production.
- CORS allows only configured origins and credentialed requests.
- Password reset deliberately returns the same response for known and unknown email addresses.
- Password-reset delivery is NOT yet integrated with an email provider. The endpoint creates a short-lived token but does not send it. Do not advertise password reset as live until transactional email delivery and the client reset screen are connected.
- Rate limiting, CSRF/origin enforcement, email verification, audit events, admin management UI, and security monitoring are production hardening tasks before opening public access.
- Do not enable real client accounts or store real client data until those controls and deployment secrets have been configured and tested.
