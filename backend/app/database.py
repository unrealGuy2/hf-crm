import os
from sqlmodel import SQLModel, create_engine

# 1. Try to get the Cloud Database URL
database_url = os.environ.get("DATABASE_URL")

# 2. If no Cloud URL exists, fallback to local SQLite
if not database_url:
    sqlite_file_name = "crm.db"
    database_url = f"sqlite:///{sqlite_file_name}"
    connect_args = {"check_same_thread": False}
else:
    # Fix for Render's Postgres URL (it starts with postgres://, SQLAlchemy needs postgresql://)
    if database_url.startswith("postgres://"):
        database_url = database_url.replace("postgres://", "postgresql://", 1)
    connect_args = {}

engine = create_engine(database_url, connect_args=connect_args)

def create_db_and_tables():
    SQLModel.metadata.create_all(engine)