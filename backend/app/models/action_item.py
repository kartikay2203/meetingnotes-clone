"""
models/action_item.py

Defines the ActionItem table - tasks extracted from a meeting
(e.g. "Send follow-up email"). One meeting has many action items
(one-to-many). This is the last model file - after this, our models
package fully covers the ER diagram from Phase 3.
"""

from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class ActionItem(Base):
    """
    Represents one row in the "action_items" table.

    Powers:
    - FR12: displaying action items on the meeting detail page
    - FR17: adding, editing, and marking action items complete
    """

    __tablename__ = "action_items"

    id = Column(Integer, primary_key=True, index=True)

    meeting_id = Column(Integer, ForeignKey("meetings.id"), nullable=False)

    # The task description itself, e.g. "Send follow-up email".
    text = Column(String, nullable=False)

    # Who the task is assigned to, e.g. "Priya".
    # nullable=True because an action item can exist unassigned.
    # This is a plain string, NOT a foreign key to Participant -
    # same reasoning as TranscriptLine.speaker_name: keeps assignment
    # flexible without forcing a formal participant record to exist
    # first.
    assignee = Column(String, nullable=True)

    # Whether this task has been checked off. Defaults to False so
    # every newly created action item starts as incomplete.
    # This is the field the checkbox in the UI directly toggles via
    # the PATCH /action-items/{id}/complete endpoint (Phase 4).
    is_completed = Column(Boolean, default=False, nullable=False)

    # When this action item was created - useful for sorting or
    # showing "added 2 days ago" style timestamps later.
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Reverse side of Meeting.action_items.
    meeting = relationship("Meeting", back_populates="action_items")
