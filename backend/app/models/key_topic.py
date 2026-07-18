"""
models/key_topic.py

Defines the KeyTopic table - a timestamped chapter/topic outline for
a meeting (e.g. "Budget discussion" at 00:15, "Q3 roadmap" at 22:10).
This is a ONE-TO-MANY relationship: one meeting can have several
key topics.
"""

from sqlalchemy import Column, Integer, String, Float, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base


class KeyTopic(Base):
    """
    Represents one row in the "key_topics" table.

    Each row is a single chapter/topic marker within a meeting.
    Clicking one in the UI jumps the media player to that timestamp,
    reusing the exact same player-sync mechanism as transcript lines.
    """

    __tablename__ = "key_topics"

    id = Column(Integer, primary_key=True, index=True)

    meeting_id = Column(Integer, ForeignKey("meetings.id"), nullable=False)

    # Short label for this topic, e.g. "Checkout redesign".
    title = Column(String, nullable=False)

    # Timestamp (in seconds) where this topic begins in the meeting.
    # Same purpose as TranscriptLine.start_time_seconds - lets the
    # frontend jump the player to this point when clicked.
    start_time_seconds = Column(Float, nullable=False)

    # Reverse side of Meeting.key_topics.
    meeting = relationship("Meeting", back_populates="key_topics")
