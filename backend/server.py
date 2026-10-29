from dotenv import load_dotenv
load_dotenv()

import os
import logging
import uuid
import secrets
from pathlib import Path
from contextlib import asynccontextmanager
from datetime import datetime, timezone, timedelta

import bcrypt
import jwt as pyjwt
import httpx
from fastapi import FastAPI, APIRouter, HTTPException, Request, Response
from fastapi.responses import StreamingResponse
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, ConfigDict, EmailStr, BeforeValidator
from typing import List, Optional, Annotated

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]



@asynccontextmanager
async def lifespan(_app: FastAPI):
    await db.users.create_index("email", unique=True)
    await db.user_sessions.create_index("session_token")
    await db.login_attempts.create_index("identifier")
    await db.concierge_messages.create_index("session_id")
    yield
    client.close()


app = FastAPI(lifespan=lifespan)
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

PyObjectId = Annotated[str, BeforeValidator(str)]
JWT_ALGORITHM = "HS256"


def get_jwt_secret() -> str:
    return os.environ["JWT_SECRET"]


class BaseDocument(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    def to_mongo(self) -> dict:
        doc = self.model_dump(by_alias=True, exclude_none=True)
        if isinstance(doc.get("created_at"), datetime):
            doc["created_at"] = doc["created_at"].isoformat()
        return doc

    @classmethod
    def from_mongo(cls, doc: dict):
        return cls(**doc)


# ---------------- Enquiries ----------------

class EnquiryCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    phone: Optional[str] = Field(default=None, max_length=40)
    interest: Optional[str] = Field(default="general", max_length=40)
    message: Optional[str] = Field(default=None, max_length=2000)
    lang: Optional[str] = Field(default="en", max_length=4)


class Enquiry(BaseDocument):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    interest: str = "general"
    message: Optional[str] = None
    lang: str = "en"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


@api_router.get("/")
async def root():
    return {"message": "The Creston Hill API", "status": "ok"}


@api_router.get("/health")
async def health():
    return {"status": "healthy"}


@api_router.post("/enquiries", response_model=Enquiry)
async def create_enquiry(input: EnquiryCreate):
    enquiry = Enquiry(**input.model_dump())
    doc = enquiry.to_mongo()
    result = await db.enquiries.insert_one(doc)
    enquiry.id = str(result.inserted_id)
    return enquiry


def require_admin(request: Request) -> None:
    """Enquiries hold visitors' personal data: only callers presenting ADMIN_TOKEN may read them."""
    expected = os.environ.get("ADMIN_TOKEN")
    if not expected:
        # No token configured: the listing is switched off rather than left open.
        raise HTTPException(status_code=404, detail="Not Found")
    supplied = request.headers.get("X-Admin-Token", "")
    if not secrets.compare_digest(supplied.encode(), expected.encode()):
        raise HTTPException(status_code=401, detail="Unauthorized")


@api_router.get("/enquiries", response_model=List[Enquiry])
async def list_enquiries(request: Request):
    require_admin(request)
    docs = await db.enquiries.find({}).sort("created_at", -1).to_list(200)
    return [Enquiry.from_mongo(d) for d in docs]


# ---------------- Auth (email/password JWT + Emergent Google session) ----------------

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))


def create_access_token(user_id: str, email: str) -> str:
    payload = {"sub": user_id, "email": email, "exp": datetime.now(timezone.utc) + timedelta(minutes=15), "type": "access"}
    return pyjwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)


def create_refresh_token(user_id: str) -> str:
    payload = {"sub": user_id, "exp": datetime.now(timezone.utc) + timedelta(days=7), "type": "refresh"}
    return pyjwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)


def set_auth_cookies(response: Response, user_id: str, email: str):
    response.set_cookie(key="access_token", value=create_access_token(user_id, email), httponly=True, secure=True, samesite="none", max_age=900, path="/")
    response.set_cookie(key="refresh_token", value=create_refresh_token(user_id), httponly=True, secure=True, samesite="none", max_age=604800, path="/")


def public_user(user: dict) -> dict:
    return {
        "user_id": user["user_id"],
        "email": user["email"],
        "name": user.get("name", ""),
        "picture": user.get("picture"),
        "auth_provider": user.get("auth_provider", "email"),
    }


async def get_current_user(request: Request) -> dict:
    bearer = None
    auth_header = request.headers.get("Authorization", "")
    if auth_header.startswith("Bearer "):
        bearer = auth_header[7:]
    candidates = [request.cookies.get("session_token"), bearer, request.cookies.get("access_token")]
    for token in [t for t in candidates if t]:
        doc = await db.user_sessions.find_one({"session_token": token})
        if doc:
            expires_at = doc["expires_at"]
            if isinstance(expires_at, str):
                expires_at = datetime.fromisoformat(expires_at)
            if expires_at.tzinfo is None:
                expires_at = expires_at.replace(tzinfo=timezone.utc)
            if expires_at < datetime.now(timezone.utc):
                raise HTTPException(status_code=401, detail="Session expired")
            user = await db.users.find_one({"user_id": doc["user_id"]}, {"_id": 0})
            if user:
                return user
        try:
            payload = pyjwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
            if payload.get("type") == "access":
                user = await db.users.find_one({"user_id": payload["sub"]}, {"_id": 0})
                if user:
                    return user
        except pyjwt.PyJWTError:
            continue
    raise HTTPException(status_code=401, detail="Not authenticated")


class RegisterInput(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginInput(BaseModel):
    email: EmailStr
    password: str


@api_router.post("/auth/register")
async def register(input: RegisterInput, response: Response):
    email = input.email.lower()
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    user = {
        "user_id": user_id,
        "email": email,
        "name": input.name.strip(),
        "password_hash": hash_password(input.password),
        "auth_provider": "email",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.users.insert_one(user)
    set_auth_cookies(response, user_id, email)
    return public_user(user)


@api_router.post("/auth/login")
async def login(input: LoginInput, request: Request, response: Response):
    email = input.email.lower()
    identifier = f"{request.client.host if request.client else 'unknown'}:{email}"
    attempts = await db.login_attempts.find_one({"identifier": identifier})
    if attempts and attempts.get("count", 0) >= 5:
        locked_until = attempts.get("locked_until")
        if locked_until:
            if isinstance(locked_until, str):
                locked_until = datetime.fromisoformat(locked_until)
            if locked_until.tzinfo is None:
                locked_until = locked_until.replace(tzinfo=timezone.utc)
            if locked_until > datetime.now(timezone.utc):
                raise HTTPException(status_code=429, detail="Too many attempts. Try again later.")
    user = await db.users.find_one({"email": email})
    if not user or not user.get("password_hash") or not verify_password(input.password, user["password_hash"]):
        await db.login_attempts.update_one(
            {"identifier": identifier},
            {"$inc": {"count": 1}, "$set": {"locked_until": (datetime.now(timezone.utc) + timedelta(minutes=15)).isoformat()}},
            upsert=True,
        )
        raise HTTPException(status_code=401, detail="Invalid email or password")
    await db.login_attempts.delete_one({"identifier": identifier})
    set_auth_cookies(response, user["user_id"], email)
    return public_user(user)


@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    session_token = request.cookies.get("session_token")
    if session_token:
        await db.user_sessions.delete_many({"session_token": session_token})
    response.delete_cookie("session_token", path="/")
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")
    return {"message": "Signed out"}


@api_router.get("/auth/me")
async def auth_me(request: Request):
    user = await get_current_user(request)
    return public_user(user)


@api_router.post("/auth/refresh")
async def refresh_token(request: Request, response: Response):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=401, detail="No refresh token")
    try:
        payload = pyjwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
    except pyjwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")
    user = await db.users.find_one({"user_id": payload["sub"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    response.set_cookie(key="access_token", value=create_access_token(user["user_id"], user["email"]), httponly=True, secure=True, samesite="none", max_age=900, path="/")
    return public_user(user)


@api_router.post("/auth/google/session")
async def google_session(request: Request, response: Response):
    session_id = request.headers.get("X-Session-ID")
    if not session_id:
        raise HTTPException(status_code=401, detail="Missing session id")
    async with httpx.AsyncClient(timeout=10) as http:
        r = await http.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id},
        )
    if r.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid session id")
    data = r.json()
    email = data["email"].lower()
    existing = await db.users.find_one({"email": email}, {"_id": 0})
    if existing:
        user_id = existing["user_id"]
        await db.users.update_one({"user_id": user_id}, {"$set": {"name": data.get("name", ""), "picture": data.get("picture")}})
        user = {**existing, "name": data.get("name", ""), "picture": data.get("picture")}
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        user = {
            "user_id": user_id,
            "email": email,
            "name": data.get("name", ""),
            "picture": data.get("picture"),
            "auth_provider": "google",
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        await db.users.insert_one(user)
    session_token = data["session_token"]
    await db.user_sessions.insert_one({
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    response.set_cookie(key="session_token", value=session_token, httponly=True, secure=True, samesite="none", max_age=604800, path="/")
    return public_user(user)


# ---------------- Private Access ----------------

@api_router.get("/private/overview")
async def private_overview(request: Request):
    user = await get_current_user(request)
    return {
        "user": public_user(user),
        "dossiers": [
            {"key": "a", "type": "Creston A", "ref": "5406", "area": 635},
            {"key": "b", "type": "Creston B", "ref": "5405", "area": 600},
            {"key": "c", "type": "Creston C", "ref": "5404", "area": 749},
            {"key": "d", "type": "Creston D", "ref": "5403", "area": 800},
        ],
        "contact": {"phone": "080 777 3636", "email": "info@thecrestonhill.com"},
    }


# ---------------- AI Estate Concierge ----------------

CONCIERGE_MODELS = {
    "chatgpt": ("openai", "gpt-5.6-terra"),
    "claude": ("anthropic", "claude-sonnet-5-5"),
    "gemini": ("gemini", "gemini-3.1-pro-preview"),
}

CONCIERGE_SYSTEM_PROMPT = """You are the Estate Concierge of The Creston Hill — a privately held, master-planned estate in Mu Si, Pak Chong, Khao Yai, Thailand, near the foothills and entrance of Khao Yai National Park, within the UNESCO-listed Dong Phayayen–Khao Yai Forest Complex.

Estate facts:
- Approximately 200 rai, planned in Zones A, B, C, D, E-1, E-2, F and G around a central lagoon.
- The Collections: four architectural references, Creston A (ref 5406, 635 sq.m.), Creston B (ref 5405, 600 sq.m.), Creston C (ref 5404, 749 sq.m.) and Creston D (ref 5403, 800 sq.m.), and a separate Land Plot collection. Plot divisions, availability and tenure are confirmed only through private enquiry.
- Banyan Tree Residences Creston Hill is a separately branded development, developed by Creston Holding Ltd. and managed by Banyan Group — distinct from the estate itself, with its own sales team and terms.
- Address: 555 Moo 3, Ban Tha Maprang, Mu Si, Pak Chong, Nakhon Ratchasima 30130, Thailand. Phone 080 777 3636, email info@thecrestonhill.com. Office hours Monday–Saturday 8:30 AM–5:30 PM ICT, Sunday by appointment.
- Access from Bangkok: Highway 1 (Phahonyothin), Mittraphap Road (Highway 2) or available M6 motorway sections, Pak Chong interchange, then Kudkla–Thamaprang Road into Mu Si.

Rules: Answer in the same language the visitor uses (Thai or English). Be warm, concise and refined. Do not state plot counts or plot availability: historical figures are being reconciled. Do not direct visitors to an entrance or gate; arrival details come from the estate team with a confirmed appointment. Veya is a nearby landmark only; do not describe any relationship, shared facility or benefit. Floor plans are not shared publicly; offer to arrange them through the estate team. No verified 360° capture of the estate exists yet. Never invent prices, availability, discounts or legal commitments — for those, invite the visitor to book a private visit or contact the estate team by phone or email."""


class ConciergeChatInput(BaseModel):
    session_id: str = Field(min_length=3, max_length=80)
    message: str = Field(min_length=1, max_length=2000)
    model: str = Field(default="chatgpt", max_length=20)
    lang: str = Field(default="en", max_length=4)


@api_router.get("/concierge/models")
async def concierge_models():
    return [{"key": k, "provider": p, "model": m} for k, (p, m) in CONCIERGE_MODELS.items()]


@api_router.get("/concierge/history")
async def concierge_history(session_id: str):
    docs = await db.concierge_messages.find(
        {"session_id": session_id}, {"_id": 0, "role": 1, "content": 1, "model": 1, "created_at": 1}
    ).sort("created_at", 1).to_list(50)
    return docs


@api_router.post("/concierge/chat")
async def concierge_chat(input: ConciergeChatInput):
    from emergentintegrations.llm.chat import LlmChat, UserMessage, TextDelta, StreamDone

    provider, model_name = CONCIERGE_MODELS.get(input.model, CONCIERGE_MODELS["chatgpt"])
    history = await db.concierge_messages.find({"session_id": input.session_id}).sort("created_at", 1).to_list(12)
    transcript = ""
    if history:
        lines = [f"{'Visitor' if h['role'] == 'user' else 'Concierge'}: {h['content']}" for h in history]
        transcript = "Conversation so far:\n" + "\n".join(lines) + "\n\n"
    prompt = f"{transcript}Visitor: {input.message}"

    async def stream():
        full = ""
        try:
            chat = LlmChat(
                api_key=os.environ["EMERGENT_LLM_KEY"],
                session_id=f"concierge_{input.session_id}_{uuid.uuid4().hex[:8]}",
                system_message=CONCIERGE_SYSTEM_PROMPT,
            ).with_model(provider, model_name)
            async for ev in chat.stream_message(UserMessage(text=prompt)):
                if isinstance(ev, TextDelta):
                    full += ev.content
                    yield ev.content
                elif isinstance(ev, StreamDone):
                    break
        except Exception as e:
            logger.error(f"Concierge error: {e}")
            yield "\n\n[The concierge is momentarily unavailable — please call 080 777 3636.]"
        finally:
            now = datetime.now(timezone.utc).isoformat()
            await db.concierge_messages.insert_one(
                {"session_id": input.session_id, "role": "user", "content": input.message, "model": input.model, "created_at": now}
            )
            if full:
                await db.concierge_messages.insert_one(
                    {"session_id": input.session_id, "role": "assistant", "content": full, "model": input.model, "created_at": datetime.now(timezone.utc).isoformat()}
                )

    return StreamingResponse(stream(), media_type="text/plain", headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)
