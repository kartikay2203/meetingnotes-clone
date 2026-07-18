"""
routers/transcript.py

Defines the single endpoint for fetching a meeting's transcript,
with optional search (FR10). Kept as its own small router file
rather than folded into meetings.py, since it's a distinct piece of
functionality the frontend calls repeatedly and independently (every
keystroke in the transcript search box), even though it's nested
under a meeting's URL.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.transcript_line import TranscriptLineOut
from app.services import meeting_service

router = APIRouter(prefix="/api/meetings", tags=["transcript"])


@router.get("/{meeting_id}/transcript", response_model=list[TranscriptLineOut])
def get_transcript(meeting_id: int, q: str | None = None, db: Session = Depends(get_db)):
    """
    GET /api/meetings/{meeting_id}/transcript?q=searchterm
    Returns transcript lines for a meeting, filtered by the optional
    "q" query parameter (FR10 - transcript search with highlighting;
    the highlighting itself happens on the frontend, once it has the
    matching lines).
    """
    return meeting_service.get_transcript_lines(db, meeting_id, search=q)
