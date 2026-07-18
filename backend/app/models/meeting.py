"""
models/meeting.py

Defines the Meeting table - the central entity in our database.
Every other table (transcript_lines, summaries, key_topics,
action_items, participants) relates back to a Meeting.
"""

from sqlalchemy import Column, Integer, String, DateTime, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class Meeting(Base):
    """
    Represents one row in the "meetings" table.

    Each attribute below becomes a column in the database.
    The relationship() calls do NOT create columns - they are
    Python-only conveniences that let us write
    "meeting.transcript_lines" instead of writing a manual
    SQL JOIN every time we need a meeting's transcript.
    """

    __tablename__ = "meetings"

    # Primary key - unique identifier for every meeting.
    # SQLite auto-increments this for us.
    id = Column(Integer, primary_key=True, index=True)

    # The meeting's display title, e.g. "Sprint Planning".
    # nullable=False means the database will reject a meeting
    # with no title - this enforces a basic data-quality rule
    # at the database level, not just in the frontend form.
    title = Column(String, nullable=False)

    # When the meeting took place. Used for sorting by recency (FR4)
    # and for date-range filtering (FR3).
    meeting_date = Column(DateTime, nullable=False)

    # Length of the meeting in seconds. Used to display duration
    # on the meeting card, and to size the media player's seek bar.
    duration_seconds = Column(Integer, default=0)

    # Path or URL to the placeholder audio file for this meeting.
    # nullable=True because a meeting created without an uploaded
    # transcript/audio can still exist with no audio file yet.
    audio_url = Column(String, nullable=True)

    # Audit timestamps - standard practice so we always know when
    # a record was created or last changed, even though the user
    # never sees these directly.
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    # ---- Relationships (Python-side only, not actual columns) ----

    # One meeting -> many transcript lines.
    # cascade="all, delete-orphan" means: if this Meeting is deleted,
    # SQLAlchemy automatically deletes all of its TranscriptLine rows
    # too, so we never end up with orphaned transcript lines pointing
    # at a meeting that no longer exists.
    transcript_lines = relationship(
        "TranscriptLine",
        back_populates="meeting",
        cascade="all, delete-orphan",
        order_by="TranscriptLine.start_time_seconds",
    )

    # One meeting -> one summary (enforced by a unique constraint
    # on Summary.meeting_id, defined in summary.py).
    summary = relationship(
        "Summary",
        back_populates="meeting",
        uselist=False,  # uselist=False tells SQLAlchemy this is a
                         # one-to-one relationship, not one-to-many,
                         # so meeting.summary returns a single object
                         # instead of a list.
        cascade="all, delete-orphan",
    )

    # One meeting -> many key topics (chapters/outline).
    key_topics = relationship(
        "KeyTopic",
        back_populates="meeting",
        cascade="all, delete-orphan",
        order_by="KeyTopic.start_time_seconds",
    )

    # One meeting -> many action items.
    action_items = relationship(
        "ActionItem",
        back_populates="meeting",
        cascade="all, delete-orphan",
    )

    # Many-to-many: meeting <-> participants, through the
    # meeting_participants join table (defined in participant.py).
    participants = relationship(
        "Participant",
        secondary="meeting_participants",
        back_populates="meetings",
    )
