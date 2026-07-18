"""
models/summary.py

Defines the Summary table - the AI-generated (or mocked/seeded)
overview paragraph for a meeting. This is a ONE-TO-ONE relationship
with Meeting: every meeting has exactly one summary.
"""

from sqlalchemy import Column, Integer, Text, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base


class Summary(Base):
    """
    Represents one row in the "summaries" table.

    Kept as a separate table (instead of a summary_text column
    directly on Meeting) so that AI-generated content is treated as
    its own distinct artifact - keeping the Meeting table focused on
    metadata, and leaving room to later support things like
    regenerating a summary without touching the meeting row itself.
    """

    __tablename__ = "summaries"

    id = Column(Integer, primary_key=True, index=True)

    # unique=True is what makes this relationship one-to-one instead
    # of one-to-many: the database will reject a second Summary row
    # pointing at a meeting_id that already has one.
    meeting_id = Column(Integer, ForeignKey("meetings.id"), nullable=False, unique=True)

    # The actual summary paragraph text. Text type since this is
    # typically a multi-sentence paragraph, not a short label.
    overview_text = Column(Text, nullable=False)

    # Reverse side of Meeting.summary.
    meeting = relationship("Meeting", back_populates="summary")
