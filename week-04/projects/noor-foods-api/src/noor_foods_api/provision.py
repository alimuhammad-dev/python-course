"""Provision an administrator or enable login for an existing customer."""
import argparse
from getpass import getpass

from pydantic import EmailStr, TypeAdapter
from sqlalchemy import func
from sqlmodel import Session, select

from .auth import hash_password
from .database import get_engine
from .models import Customer, LoginAccount


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("role", choices=["admin", "user"])
    parser.add_argument("email")
    args = parser.parse_args()
    email = TypeAdapter(EmailStr).validate_python(args.email).lower()
    with Session(get_engine()) as session:
        if session.get(LoginAccount, email):
            parser.exit(1, "This login already exists.\n")
        customer = session.exec(select(Customer).where(func.lower(Customer.email) == email)).one_or_none()
        if (args.role == "user") != bool(customer):
            parser.exit(1, "Use an existing customer email for user access and a separate email for admin access.\n")
        password = getpass("New password (12 to 256 characters): ")
        if not 12 <= len(password) <= 256 or password != getpass("Confirm password: "):
            parser.exit(1, "Password length or confirmation failed.\n")
        session.add(LoginAccount(email=email, password_hash=hash_password(password),
                                 customer_id=customer.customer_id if customer else None))
        session.commit()
        print("Login created.")


if __name__ == "__main__":
    main()
