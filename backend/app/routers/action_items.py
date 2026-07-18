"""
routers/action_items.py

Defines HTTP endpoints for action items (FR12, FR17). Unlike
meetings.py, this router does NOT use a single shared prefix, because
our API design (Phase 4) intentionally mixes two URL styles:
    - creation is nested under its parent meeting:
          POST /api/meetings/{meeting_id}/action-items
    - update/toggle/delete operate on an already-known item by its
      own id, so they are flattened:
          PUT /api/action-items/{id}
          PATCH /api/action-items/{id}/complete
          DELETE /api/action-items/{id}
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.action_item import (
    ActionItemCreate,
    ActionItemUpdate,
    ActionItemCompleteUpdate,
    ActionItemOut,
)
from app.services import action_item_service

router = APIRouter(tags=["action_items"])


@router.post(
    "/api/meetings/{meeting_id}/action-items",
    response_model=ActionItemOut,
    status_code=201,
)
def create_action_item(
    meeting_id: int, item_data: ActionItemCreate, db: Session = Depends(get_db)
):
    """
    POST /api/meetings/{meeting_id}/action-items
    Adds a new action item to a meeting (FR17).

    Note: we don't check here whether meeting_id actually exists
    before creating the item. If an invalid meeting_id is passed, the
    database's foreign key constraint will reject the insert. This is
    a simplicity trade-off - a stricter version could look up the
    meeting first and return a clearer 404, but that's an extra query
    for a case that shouldn't normally happen from our own frontend.
    """
    return action_item_service.create_action_item(db, meeting_id, item_data)


@router.put("/api/action-items/{item_id}", response_model=ActionItemOut)
def update_action_item(
    item_id: int, item_data: ActionItemUpdate, db: Session = Depends(get_db)
):
    """
    PUT /api/action-items/{item_id}
    Edits an action item's text and/or assignee (FR17).
    """
    item = action_item_service.update_action_item(db, item_id, item_data)
    if item is None:
        raise HTTPException(status_code=404, detail="Action item not found")
    return item


@router.patch("/api/action-items/{item_id}/complete", response_model=ActionItemOut)
def toggle_action_item_complete(
    item_id: int, complete_data: ActionItemCompleteUpdate, db: Session = Depends(get_db)
):
    """
    PATCH /api/action-items/{item_id}/complete
    Toggles an action item's completed state (FR17) - this is what
    the checkbox in the UI calls.
    """
    item = action_item_service.toggle_action_item_complete(
        db, item_id, complete_data.is_completed
    )
    if item is None:
        raise HTTPException(status_code=404, detail="Action item not found")
    return item


@router.delete("/api/action-items/{item_id}", status_code=204)
def delete_action_item(item_id: int, db: Session = Depends(get_db)):
    """
    DELETE /api/action-items/{item_id}
    Deletes a single action item (FR17).
    """
    deleted = action_item_service.delete_action_item(db, item_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Action item not found")
