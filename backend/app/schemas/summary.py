"""
schemas/summary.py

Defines the response shape for a meeting's summary. Read-only, same
reasoning as transcript_line.py: per Phase 4's API design, a summary
is generated (mocked/seeded/LLM-generated) at meeting-creation time,
not created or edited directly through its own endpoint in core
scope.
"""

from pydantic import BaseModel


class SummaryOut(BaseModel):
    """
    Shape of a meeting's summary as returned by the API.
    """

    overview_text: str

    model_config = {"from_attributes": True}
