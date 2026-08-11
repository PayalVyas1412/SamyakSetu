from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker,DeclarativeBase
from core.config import settings
from urllib.parse import quote_plus

server = settings.DB_HOST.removeprefix("Server=")
odbc_connection = quote_plus(
    "DRIVER={ODBC Driver 17 for SQL Server};"
    f"SERVER={server};"
    f"DATABASE={settings.DB_NAME};"
    f"UID={settings.DB_USER};"
    f"PWD={settings.DB_PASSWORD};"
    "MARS_Connection=Yes;"
)
DATABASE_URL = f"mssql+pyodbc:///?odbc_connect={odbc_connection}"

engine=create_engine(DATABASE_URL)
SessionLocal=sessionmaker(autocommit=False,autoflush=False,bind=engine)

class Base(DeclarativeBase):
    pass

def get_db():
    db=SessionLocal()
    try:
        yield db
    finally:
        db.close()
