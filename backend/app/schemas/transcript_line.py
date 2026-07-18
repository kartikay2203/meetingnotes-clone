"""
schemas/transcript_line.py

Defines the response shape for a transcript line. There is no
TranscriptLineCreate or TranscriptLineUpdate schema here on purpose:
per our API design (Phase 4), individual transcript lines are never
created or edited one at a time through the API - they are generated
in bulk when a meeting is created (by splitting the pasted/uploaded
transcript text). So this entity only ever needs to be READ, never
written to directly by a client.
"""

from pydantic import BaseModel


class TranscriptLineOut(BaseModel):
    """
    Shape of one transcript line as returned by the API - used both
    inside the full meeting detail response and by the dedicated
    GET /api/meetings/{id}/transcript endpoint (Phase 4).
    """

    id: int
    speaker_name: str
    start_time_seconds: float
    text: str

    model_config = {"from_attributes": True}
