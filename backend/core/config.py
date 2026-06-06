from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    # Jo variables ke aage default value nahi hai, unhe Pydantic automatically "Required" maan lega.
    DATABASE_URL: str
    SECRET_KEY: str
    
    EMAIL_HOST_USER: str
    EMAIL_HOST_PASSWORD: str

    ALGORITHM: str = "HS256"
    FRONTEND_URL: str = "http://localhost:5173"
    
    REDIS_HOST: str = "localhost"
    REDIS_PORT: int = 6379

    CORS_ORIGINS: list[str] = ["http://localhost:5173"]
    ALLOWED_HOSTS: list[str] = ["localhost", "127.0.0.1"]

    class Config:
        env_file = ".env"
        # Comma separated strings ko list mein convert karne ke liye
        env_parse_list = True

settings = Settings()