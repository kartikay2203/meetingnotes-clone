"""
main.py

The application entrypoint. Running "uvicorn app.main:app" starts the
server defined here. This file's only job is to:
    1. Create the FastAPI app instance
    2. Create database tables if they don't exist yet
    3. Allow the frontend (running on a different origin) to call us
    4. Wire up all the routers

No business logic or endpoint definitions live here - those are all
in routers/.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import engine, Base, SessionLocal
from app import models  # noqa: F401  (import needed so Base.metadata
                          # knows about every table - see models/__init__.py)
from app.models.meeting import Meeting
from app.routers import meetings, transcript, action_items

# Create all tables defined by our models, if they don't already
# exist in meetings.db. This is safe to run every time the app
# starts - it does nothing to tables that already exist.
Base.metadata.create_all(bind=engine)


def seed_if_empty():
    """
    Automatically populates the database with sample data on startup,
    but ONLY if it's currently empty (zero meetings).

    Why this exists: our hosting platform's free tier (Render) does
    not provide shell/SSH access, so we can't manually run
    "python -m app.seed.seed_data" after each deploy the way we do
    locally. Checking "is the database empty?" on every startup and
    seeding only when needed solves this without requiring shell
    access on any platform - it's a no-op on every restart after the
    first one, since the database won't be empty anymore.
    """
    db = SessionLocal()
    try:
        meeting_count = db.query(Meeting).count()
        if meeting_count == 0:
            # Imported here (not at the top of the file) to avoid
            # loading the seed script's dependencies on every single
            # request - we only need it this one time, if at all.
            from app.seed.seed_data import seed_database
            seed_database()
    finally:
        db.close()


seed_if_empty()

app = FastAPI(
    title="Fireflies Clone API",
    description="Backend API for a Fireflies.ai-style meeting notes and transcription platform.",
    version="1.0.0",
)

# CORS (Cross-Origin Resource Sharing) setup.
#
# By default, browsers block a webpage running on one origin (e.g.
# http://localhost:3000, our Next.js frontend) from calling an API on
# a different origin (e.g. http://localhost:8000, this backend). This
# middleware explicitly tells the browser "requests from these
# origins are allowed."
#
# allow_origins lists the frontend URLs we trust. We include both the
# local development URL and a placeholder for the deployed Vercel URL
# - replace the Vercel one with your actual deployed frontend URL
# once you deploy.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "https://meetingnotes-clone-three.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Wire up every router. Each one already defines its own path
# prefixes internally (see routers/meetings.py, transcript.py,
# action_items.py), so no additional prefix is added here.
app.include_router(meetings.router)
app.include_router(transcript.router)
app.include_router(action_items.router)


@app.get("/")
def health_check():
    """
    A simple root endpoint used to confirm the server is running -
    useful when checking a fresh deployment on Render, or just
    confirming "uvicorn app.main:app --reload" started correctly.
    """
    return {"status": "ok", "message": "Fireflies Clone API is running"}
