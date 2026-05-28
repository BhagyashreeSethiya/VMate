from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from core.config import settings

db_url = settings.DATABASE_URL

# ✨ Fix for Render/Railway: postgres:// ko postgresql:// se replace kiya
if db_url and db_url.startswith("postgres://"):
    db_url = db_url.replace("postgres://", "postgresql://", 1)

# 🚀 pool_pre_ping=True lagaya taaki dropped connections se app crash na ho
engine = create_engine(db_url, pool_pre_ping=True, future=True)

SessionLocal = sessionmaker(bind=engine, autoflush=False)
Base = declarative_base()

