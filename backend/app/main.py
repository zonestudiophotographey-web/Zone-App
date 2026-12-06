from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.base import BaseHTTPMiddleware
from fastapi.responses import JSONResponse
from app.config import get_settings
from app.database import engine
from app.auth import router as auth_router

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Database schema is managed by Alembic migrations during deployment.
    yield


app = FastAPI(title="ZONE APP Authentication API", version="1.0.0", lifespan=lifespan)
class TrustedOriginMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        if request.method in {"POST", "PUT", "PATCH", "DELETE"}:
            origin = request.headers.get("origin")
            if origin and origin.rstrip("/") not in settings.origins:
                return JSONResponse(status_code=403, content={"detail": "Untrusted request origin"})
        return await call_next(request)


app.add_middleware(TrustedOriginMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "X-Requested-With"],
)
app.include_router(auth_router)


@app.get("/health")
def health():
    return {"status": "ok", "service": "zone-app-auth"}


@app.get("/")
def root():
    return {"service": "ZONE APP API", "docs": "/docs" if settings.app_env != "production" else None}


@app.exception_handler(Exception)
async def unhandled_error(request: Request, exc: Exception):
    # Do not leak database or internal exception details to clients.
    return JSONResponse(status_code=500, content={"detail": "An unexpected server error occurred."})
