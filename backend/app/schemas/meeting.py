"""
schemas/meeting.py

Defines the Pydantic schemas for the Meeting entity - these describe
what a request/response LOOKS LIKE over the API, separate from
models/meeting.py which describes how it is STORED in the database.

Why they need to be separate (recap from Phase 7):
- A create request has no "id" (the database generates it).
- A response needs "id" plus computed/nested fields like a list of
  participant names, which is not a literal column on the meetings
  table - it comes from a relationship/join.
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel

from app.schemas.transcript_line import TranscriptLineOut
from app.schemas.summary import SummaryOut
from app.schemas.key_topic import KeyTopicOut
from app.schemas.action_item import ActionItemOut


class MeetingBase(BaseModel):
    """
    Fields shared between creating and updating a meeting.
    Both MeetingCreate and MeetingUpdate inherit from this instead of
    repeating the same two fields twice - a small but genuine reuse,
    not an unnecessary abstraction.
    """

    title: str
    participants: list[str] = []
    # participants is a list of plain names (e.g. ["Rahul", "Priya"]),
    # NOT a list of Participant model objects. The service layer
    # (Phase 7) is responsible for turning these names into actual
    # Participant rows - find-or-create by name - and linking them.
    # Keeping the API-facing shape as plain strings is simpler for
    # the frontend to send than requiring participant IDs it doesn't
    # have yet.


class MeetingCreate(MeetingBase):
    """
    Shape of the request body for POST /api/meetings (FR14).

    meeting_date is required - every meeting needs a date to sort
    and filter by (FR3, FR4).

    transcript_text is optional: a meeting can be created purely from
    a form with no transcript yet, or with a full pasted/uploaded
    transcript that the service layer will split into TranscriptLine
    rows.
    """

    meeting_date: datetime
    transcript_text: Optional[str] = None


class MeetingUpdate(BaseModel):
    """
    Shape of the request body for PUT /api/meetings/{id} (FR15).

    Deliberately does NOT inherit from MeetingBase, because every
    field here is optional - the client only sends what it wants to
    change. This is different from MeetingCreate, where title and
    participants are required because a brand new meeting must have
    them from the start.
    """

    title: Optional[str] = None
    participants: Optional[list[str]] = None


class MeetingListOut(BaseModel):
    """
    Shape of each item returned by GET /api/meetings (the dashboard
    list, FR1-FR4). Deliberately lightweight - it does NOT include
    the full transcript, summary, or action items, since the
    dashboard only needs to render meeting cards, not full detail.
    """

    id: int
    title: str
    meeting_date: datetime
    duration_seconds: int
    participants: list[str]

    # This tells Pydantic it's allowed to read these fields directly
    # off a SQLAlchemy model object's attributes (e.g. db_meeting.id),
    # not just off a plain dictionary. Without this, we would have to
    # manually convert every SQLAlchemy object to a dict before
    # returning it.
    model_config = {"from_attributes": True}


class MeetingDetailOut(BaseModel):
    """
    Shape of the response for GET /api/meetings/{id} - the Meeting
    Detail page (Phase 4). This is the "everything in one call"
    endpoint: it nests transcript lines, summary, key topics, and
    action items directly inside the meeting object.

    Why nest everything here instead of making the frontend call
    four separate endpoints (transcript, summary, key-topics,
    action-items) on page load: fewer round trips, and the meeting
    detail page genuinely needs all of this data at once to render.
    The trade-off is a larger response payload, which is an
    acceptable cost at this project's scale (see Phase 4 for the
    full discussion of this decision).

    Optional[SummaryOut] because a brand new meeting created without
    a transcript will not have a summary generated yet.
    """

    id: int
    title: str
    meeting_date: datetime
    duration_seconds: int
    audio_url: Optional[str]
    participants: list[str]

    transcript_lines: list[TranscriptLineOut]
    summary: Optional[SummaryOut]
    key_topics: list[KeyTopicOut]
    action_items: list[ActionItemOut]

    model_config = {"from_attributes": True}
