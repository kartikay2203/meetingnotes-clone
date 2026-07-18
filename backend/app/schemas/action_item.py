"""
schemas/action_item.py

Defines the Pydantic schemas for the ActionItem entity. Unlike
TranscriptLine, action items support full CRUD (FR17: add, edit,
mark complete), so this file has more schemas than
transcript_line.py.
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class ActionItemCreate(BaseModel):
    """
    Shape of the request body for
    POST /api/meetings/{meeting_id}/action-items (Phase 4).
    """

    text: str
    assignee: Optional[str] = None
    # assignee is optional because a task can exist unassigned
    # (see models/action_item.py for the same reasoning).


class ActionItemUpdate(BaseModel):
    """
    Shape of the request body for PUT /api/action-items/{id}
    (editing the task text/assignee, not the completion state).
    """

    text: Optional[str] = None
    assignee: Optional[str] = None


class ActionItemCompleteUpdate(BaseModel):
    """
    Shape of the request body for
    PATCH /api/action-items/{id}/complete.

    This is a deliberately tiny, single-purpose schema - it exists
    only so the frontend checkbox can send exactly one field
    ({"is_completed": true}) instead of the whole action item object
    every time someone ticks a box. This mirrors the dedicated
    endpoint decision made in Phase 4.
    """

    is_completed: bool


class ActionItemOut(BaseModel):
    """
    Shape of an action item as returned by the API.
    """

    id: int
    text: str
    assignee: Optional[str]
    is_completed: bool
    created_at: datetime

    model_config = {"from_attributes": True}
