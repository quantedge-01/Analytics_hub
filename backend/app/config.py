from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    anthropic_api_key: str = ""
    database_crm_url: str = "mongodb://localhost:27017/crm_db"
    database_oms_url: str = "mongodb://localhost:27017/oms_db"
    database_pms_url: str = "mongodb://localhost:27017/pms_db"
    database_finance_url: str = "mongodb://localhost:27017/finance_db"
    database_hms_url: str = "mongodb://localhost:27017/hms_db"
    # Comma-separated string, split in main.py
    allowed_origins: str = "http://localhost:5173,http://localhost:3000"
    environment: str = "development"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
