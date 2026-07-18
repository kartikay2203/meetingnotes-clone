"""
database.py

This file sets up everything needed to talk to our SQLite database
using SQLAlchemy. Every model (Meeting, TranscriptLine, etc.) and every
API router depends on the objects defined here.
"""

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# SQLITE_DATABASE_URL tells SQLAlchemy where our database file lives.
# "sqlite:///./meetings.db" means: use SQLite, and store the file
# named "meetings.db" in the same folder we run the server from.
SQLITE_DATABASE_URL = "sqlite:///./meetings.db"

# The engine is the actual connection to the database.
# connect_args={"check_same_thread": False} is required specifically for
# SQLite when used with FastAPI, because FastAPI can handle multiple
# requests using different threads, but SQLite normally only allows
# the thread that created a connection to use it. This setting relaxes
# that restriction safely for our use case (single-file, low-concurrency app).
engine = create_engine(
    SQLITE_DATABASE_URL,
    connect_args={"check_same_thread": False}
)

# SessionLocal is a factory: calling SessionLocal() creates a new
# database session (a temporary "conversation" with the database).
# We create a NEW session per request instead of sharing one globally,
# so that requests from different users never interfere with each other.
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base is the parent class that every SQLAlchemy model will inherit from.
# Inheriting from Base is what tells SQLAlchemy "this Python class
# represents a real database table."
Base = declarative_base()


def get_db():
    """
    get_db is a dependency function used with FastAPI's Depends().

    How it works:
    1. A new database session is created.
    2. It is "yielded" (handed) to whichever route function asked for it.
    3. After that route function finishes (success OR error), the code
       after "yield" runs automatically, closing the session.

    Why this pattern instead of manually opening/closing a session in
    every single route:
    - Every route gets a session the exact same way (consistency).
    - We never forget to close a session (which would leak connections).
    - In tests, we can swap this function to point at a temporary test
      database without touching a single router file.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
