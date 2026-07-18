"""
models/participant.py

Defines the Participant table and the meeting_participants
association table that resolves the many-to-many relationship
between meetings and participants.

Why a many-to-many relationship here:
A single meeting has multiple participants, AND a single participant
(e.g. "Rahul") attends multiple different meetings over time. Neither
side "belongs" to the other - so this cannot be modeled as a simple
one-to-many foreign key. It needs a join table in between.
"""

from sqlalchemy import Column, Integer, String, Table, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base


# meeting_participants is the join table that connects meetings and
# participants. It is defined as a plain SQLAlchemy Table (not a full
# model class) because it holds no meaningful data of its own - just
# two foreign keys linking a meeting to a participant. This is the
# standard SQLAlchemy pattern for pure many-to-many "link" tables.
meeting_participants = Table(
    "meeting_participants",
    Base.metadata,
    Column("meeting_id", Integer, ForeignKey("meetings.id"), primary_key=True),
    Column("participant_id", Integer, ForeignKey("participants.id"), primary_key=True),
)


class Participant(Base):
    """
    Represents one row in the "participants" table.

    A participant is a person's name that can be attached to any
    number of meetings. Keeping this as its own table (instead of a
    comma-separated string on the meetings table) is what lets us
    filter meetings by participant name with a real SQL query
    instead of fragile text matching.
    """

    __tablename__ = "participants"

    id = Column(Integer, primary_key=True, index=True)

    # The participant's display name, e.g. "Rahul".
    # We keep this simple - just a name, no email or user account,
    # since real authentication is explicitly out of scope
    # (see Phase 1 - Out of Scope).
    name = Column(String, nullable=False, unique=True)

    # Reverse side of Meeting.participants - lets us write
    # "participant.meetings" to see every meeting this person
    # attended, going through the meeting_participants join table.
    meetings = relationship(
        "Meeting",
        secondary=meeting_participants,
        back_populates="participants",
    )
