"""Create a client or studio-admin account interactively.

Run from backend/: python -m app.cli.create_client
"""
import getpass
from sqlalchemy import select
from app.database import SessionLocal
from app.models import User
from app.security import hash_password


def main():
    email = input("Account email: ").strip().lower()
    full_name = input("Full name: ").strip()
    role = input("Role (client/admin) [client]: ").strip().lower() or "client"
    if role not in {"client", "admin"}:
        raise SystemExit("Role must be client or admin.")
    password = getpass.getpass("Temporary password (minimum 12 characters): ")
    if len(password) < 12:
        raise SystemExit("Password must be at least 12 characters.")
    with SessionLocal() as db:
        if db.scalar(select(User).where(User.email == email)):
            raise SystemExit("An account with that email already exists.")
        db.add(User(email=email, full_name=full_name, role=role, password_hash=hash_password(password)))
        db.commit()
    print(f"Created {role} account for {email}.")


if __name__ == "__main__":
    main()
