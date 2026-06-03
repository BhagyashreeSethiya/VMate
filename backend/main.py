from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware

# ✨ Apni settings file ko import kiya
from core.config import settings

from db.database import engine, Base
from models.users import User
from models.preferences import Preference
from routers import users, matches, preferences, auth, contact_requests, block
from core.exception_handlers import app_exception_handler, generic_exception_handler
from core.exceptions import AppException
from core.logging_middleware import LoggingMiddleware
from core.request_id_middleware import RequestIDMiddleware
from core.asgi_middleware import SimpleASGIMiddleware

app = FastAPI()

Base.metadata.create_all(bind=engine)

# 🔒 Trusted Host Middleware (Ab .env se aayega)
app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=settings.ALLOWED_HOSTS 
)

# 🔒 CORS Middleware (Ab .env se aayega)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS, # Ab .env se aayega
    allow_credentials=True, # Authentication/Cookies ke liye zaroori
    allow_methods=["*"],
    allow_headers=["*"],
)

# Custom Middleware
app.add_middleware(LoggingMiddleware)
app.add_middleware(RequestIDMiddleware)

# ASGI Middleware
app.add_middleware(SimpleASGIMiddleware)

# Routers
app.include_router(users.router)
app.include_router(preferences.router)
app.include_router(matches.router)
app.include_router(auth.router)
app.include_router(contact_requests.router)
app.include_router(block.router)

# Register exception handlers
app.add_exception_handler(AppException, app_exception_handler)
app.add_exception_handler(Exception, generic_exception_handler)