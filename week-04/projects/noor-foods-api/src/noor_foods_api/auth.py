import hashlib
import secrets
from datetime import timedelta
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, Response
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import delete, func
from sqlmodel import col, select

from .dependencies import SessionDep
from .models import City, Customer, LoginAccount, LoginSession, utc_now

router = APIRouter(prefix="/auth", tags=["authentication"])
bearer = HTTPBearer(auto_error=False)
Credentials = Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)]


def hash_password(password: str, salt: str | None = None) -> str:
    salt = salt or secrets.token_hex(16)
    digest = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt), n=2**15,
                            r=8, p=1, maxmem=64*1024*1024)
    return salt + "." + digest.hex()


def token_digest(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def current_account(session: SessionDep, credentials: Credentials) -> LoginAccount:
    if credentials:
        ticket = session.get(LoginSession, token_digest(credentials.credentials))
        if ticket and ticket.expires_at > utc_now():
            account = session.get(LoginAccount, ticket.email)
            if account and (account.customer_id is None or session.get(Customer, account.customer_id).is_active):
                return account
    raise HTTPException(401, "Please sign in again")


AccountDep = Annotated[LoginAccount, Depends(current_account)]


def require_admin(account: AccountDep):
    if account.customer_id is not None:
        raise HTTPException(403, "Administrator access required")


def require_customer(account: AccountDep) -> int:
    if account.customer_id is None:
        raise HTTPException(403, "Customer sign-in required")
    return account.customer_id


class Login(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=256)


class Registration(Login):
    password: str = Field(min_length=12, max_length=256)
    name: str = Field(min_length=1, max_length=150)
    city_id: int = Field(gt=0)


@router.get("/cities")
def cities(session: SessionDep):
    return [{"id": c.city_id, "name": c.name} for c in session.exec(select(City).order_by(City.name))]


@router.post("/register", status_code=201)
def register(data: Registration, session: SessionDep):
    email = str(data.email).lower()
    if not data.name.strip() or not session.get(City, data.city_id):
        raise HTTPException(422, "Enter your name and choose a city")
    if session.get(LoginAccount, email) or session.exec(select(Customer).where(func.lower(Customer.email) == email)).first():
        raise HTTPException(409, "This email is already in use")
    customer = Customer(full_name=data.name.strip(), email=email, city_id=data.city_id, signed_up_at=utc_now())
    session.add(customer)
    session.flush()
    session.add(LoginAccount(email=email, customer_id=customer.customer_id, password_hash=hash_password(data.password)))
    session.commit()
    return {"message": "Account created"}


@router.post("/login/{role}")
def login(role: Literal["admin", "user"], data: Login, session: SessionDep, response: Response):
    account = session.get(LoginAccount, str(data.email).lower())
    salt = account.password_hash.split(".")[0] if account else None
    candidate = hash_password(data.password, salt)
    if (not account or not secrets.compare_digest(candidate, account.password_hash)
        or (role == "admin") != (account.customer_id is None)
        or (account.customer_id is not None and not session.get(Customer, account.customer_id).is_active)):
        raise HTTPException(401, "Email or password is incorrect for this sign-in")
    token = secrets.token_urlsafe(32)
    session.exec(delete(LoginSession).where(col(LoginSession.expires_at) <= utc_now()))
    session.add(LoginSession(email=account.email, token_digest=token_digest(token),
                             expires_at=utc_now() + timedelta(hours=8)))
    session.commit()
    response.headers["Cache-Control"] = "no-store"
    return {"token": token}


@router.get("/me")
def me(account: AccountDep):
    return {"email": account.email, "customer_id": account.customer_id,
            "role": "admin" if account.customer_id is None else "user"}


@router.post("/logout", status_code=204)
def logout(session: SessionDep, credentials: Credentials):
    if credentials:
        session.exec(delete(LoginSession).where(col(LoginSession.token_digest) == token_digest(credentials.credentials)))
        session.commit()
    return Response(status_code=204)
