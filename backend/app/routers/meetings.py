"""
routers/meetings.py

Defines the HTTP endpoints for meetings, matching the API design from
Phase 4. Every function here follows the same 3-step pattern:
    1. Receive the request (FastAPI has already validated it against
       the relevant Pydantic schema)
    2. Call the matching meeting_service function
    3. Shape and return the HTTP response

No business logic lives here - that's all in services/meeting_service.py.
"""

from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.meeting import Meeting
from app.schemas.meeting import (
    MeetingCreate,
    MeetingUpdate,
    MeetingListOut,
    MeetingDetailOut,
)
from app.services import meeting_service

# APIRouter groups all meeting endpoints together. prefix="/api/meetings"
# means every path below is relative to that - e.g. @router.get("/")
# actually becomes GET /api/meetings.
router = APIRouter(prefix="/api/meetings", tags=["meetings"])


# ---------------------------------------------------------------
# Response-shaping helpers
#
# These convert a Meeting model object (which has a list of
# Participant objects) into our schemas (which expect a list of
# plain participant name strings). This conversion can't be done
# automatically by Pydantic's from_attributes, so we do it explicitly
# here - this is a "presentation" concern, not business logic, which
# is why it lives in the router rather than the service.
# ---------------------------------------------------------------


def _to_list_out(meeting: Meeting) -> MeetingListOut:
    return MeetingListOut(
        id=meeting.id,
        title=meeting.title,
        meeting_date=meeting.meeting_date,
        duration_seconds=meeting.duration_seconds,
        participants=[p.name for p in meeting.participants],
    )


def _to_detail_out(meeting: Meeting) -> MeetingDetailOut:
    return MeetingDetailOut(
        id=meeting.id,
        title=meeting.title,
        meeting_date=meeting.meeting_date,
        duration_seconds=meeting.duration_seconds,
        audio_url=meeting.audio_url,
        participants=[p.name for p in meeting.participants],
        transcript_lines=meeting.transcript_lines,
        summary=meeting.summary,
        key_topics=meeting.key_topics,
        action_items=meeting.action_items,
    )


# ---------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------


@router.get("/", response_model=list[MeetingListOut])
def list_meetings(
    search: str | None = None,
    participant: str | None = None,
    from_date: datetime | None = None,
    to_date: datetime | None = None,
    db: Session = Depends(get_db),
):
    """
    GET /api/meetings
    Powers the dashboard (FR1-FR4). Query parameters are all optional -
    calling this with no parameters returns every meeting, sorted by
    most recent first.
    """
    meetings = meeting_service.list_meetings(
        db, search=search, participant=participant, from_date=from_date, to_date=to_date
    )
    return [_to_list_out(m) for m in meetings]


@router.get("/{meeting_id}", response_model=MeetingDetailOut)
def get_meeting(meeting_id: int, db: Session = Depends(get_db)):
    """
    GET /api/meetings/{meeting_id}
    Powers the Meeting Detail page (FR6-FR13) - returns everything
    needed to render that page in one call.
    """
    meeting = meeting_service.get_meeting(db, meeting_id)
    if meeting is None:
        # HTTPException is FastAPI's way of returning a non-200
        # response with a JSON error body: {"detail": "..."}.
        raise HTTPException(status_code=404, detail="Meeting not found")
    return _to_detail_out(meeting)


@router.post("/", response_model=MeetingDetailOut, status_code=201)
def create_meeting(meeting_data: MeetingCreate, db: Session = Depends(get_db)):
    """
    POST /api/meetings
    Creates a new meeting (FR14). FastAPI has already validated the
    request body against MeetingCreate before this function runs -
    if validation fails, FastAPI returns 422 automatically without
    ever reaching this code.
    """
    meeting = meeting_service.create_meeting(db, meeting_data)
    return _to_detail_out(meeting)


@router.put("/{meeting_id}", response_model=MeetingDetailOut)
def update_meeting(
    meeting_id: int, meeting_data: MeetingUpdate, db: Session = Depends(get_db)
):
    """
    PUT /api/meetings/{meeting_id}
    Edits meeting metadata (FR15) - title and/or participants only.
    """
    meeting = meeting_service.update_meeting(db, meeting_id, meeting_data)
    if meeting is None:
        raise HTTPException(status_code=404, detail="Meeting not found")
    return _to_detail_out(meeting)


@router.delete("/{meeting_id}", status_code=204)
def delete_meeting(meeting_id: int, db: Session = Depends(get_db)):
    """
    DELETE /api/meetings/{meeting_id}
    Deletes a meeting and (via cascade) all of its transcript lines,
    summary, key topics, and action items (FR16).

    Returns no response body on success - a 204 status code by
    convention means "success, nothing more to say."
    """
    deleted = meeting_service.delete_meeting(db, meeting_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Meeting not found")
    # No return statement needed - FastAPI sends an empty 204 response.
