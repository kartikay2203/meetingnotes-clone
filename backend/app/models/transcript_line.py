"""
models/transcript_line.py

Defines the TranscriptLine table. Each row is ONE spoken line in a
meeting's transcript - who said it, when (timestamp), and what was
said. This granular, per-line structure is what makes speaker labels,
timestamps, transcript search, and player-sync possible - a single
big text blob on the Meeting table could not support any of those.
"""

from sqlalchemy import Column, Integer, String, Float, Text, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base


class TranscriptLine(Base):
    """
    Represents one row in the "transcript_lines" table.

    One Meeting has many TranscriptLines (one-to-many), ordered by
    start_time_seconds so they naturally read top-to-bottom in the
    order they were spoken.
    """

    __tablename__ = "transcript_lines"

    id = Column(Integer, primary_key=True, index=True)

    # Foreign key linking this line back to its parent meeting.
    # nullable=False because a transcript line can never exist
    # without belonging to some meeting.
    meeting_id = Column(Integer, ForeignKey("meetings.id"), nullable=False)

    # Who spoke this line, e.g. "Rahul".
    # This is a plain string, NOT a foreign key to the Participant
    # table. That is a deliberate simplicity choice: in this project,
    # speaker names come from seeded/mocked transcript data, and
    # tying every single line to a formal Participant record would
    # add relational complexity without a real benefit at this scale.
    speaker_name = Column(String, nullable=False)

    # Timestamp (in seconds) when this line was spoken, e.g. 12.5.
    # This is the field that powers:
    #   - clicking a line to seek the media player (FR8)
    #   - highlighting the active line as the player progresses (FR9)
    # Float (not Integer) so we can represent sub-second precision
    # if needed, even though most seed data will use whole seconds.
    start_time_seconds = Column(Float, nullable=False)

    # The actual spoken text of this line.
    # We use Text instead of String because transcript lines can be
    # long, and Text is meant for unbounded-length content.
    text = Column(Text, nullable=False)

    # Reverse side of Meeting.transcript_lines - lets us write
    # "transcript_line.meeting" to get back to the parent meeting.
    meeting = relationship("Meeting", back_populates="transcript_lines")
