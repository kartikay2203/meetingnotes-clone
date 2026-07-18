"""
schemas/key_topic.py

Defines the response shape for a meeting's key topics / chapters.
Read-only, same reasoning as summary.py and transcript_line.py.
"""

from pydantic import BaseModel


class KeyTopicOut(BaseModel):
    """
    Shape of one key topic as returned by the API. Used both inside
    the full meeting detail response and by the dedicated
    GET /api/meetings/{id}/key-topics endpoint (Phase 4).
    """

    id: int
    title: str
    start_time_seconds: float

    model_config = {"from_attributes": True}
