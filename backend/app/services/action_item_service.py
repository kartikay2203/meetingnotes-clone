"""
services/action_item_service.py

Contains business logic for action items (FR12, FR17). Kept in its
own file, separate from meeting_service.py, because action items are
a distinct entity with their own CRUD lifecycle - grouping every
entity's logic into one giant "meeting_service" file would make it
harder to navigate and explain in an interview.
"""

from sqlalchemy.orm import Session

from app.models.action_item import ActionItem
from app.schemas.action_item import ActionItemCreate, ActionItemUpdate


def create_action_item(
    db: Session, meeting_id: int, item_data: ActionItemCreate
) -> ActionItem:
    """
    Creates a new action item under a specific meeting.
    Called by POST /api/meetings/{meeting_id}/action-items.
    """
    new_item = ActionItem(
        meeting_id=meeting_id,
        text=item_data.text,
        assignee=item_data.assignee,
    )
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    return new_item


def get_action_item(db: Session, item_id: int) -> ActionItem | None:
    """
    Fetches a single action item by its own id. Used internally by
    update/toggle/delete below, and can also be used by the router
    to check existence before responding.
    """
    return db.query(ActionItem).filter(ActionItem.id == item_id).first()


def update_action_item(
    db: Session, item_id: int, item_data: ActionItemUpdate
) -> ActionItem | None:
    """
    Updates an action item's text and/or assignee.
    Called by PUT /api/action-items/{id}.

    Deliberately does NOT touch is_completed - that field has its own
    dedicated function below, matching the dedicated PATCH endpoint
    decided in Phase 4.
    """
    item = get_action_item(db, item_id)
    if item is None:
        return None

    if item_data.text is not None:
        item.text = item_data.text

    if item_data.assignee is not None:
        item.assignee = item_data.assignee

    db.commit()
    db.refresh(item)
    return item


def toggle_action_item_complete(
    db: Session, item_id: int, is_completed: bool
) -> ActionItem | None:
    """
    Sets an action item's completion state.
    Called by PATCH /api/action-items/{id}/complete.

    A separate function (rather than folding this into
    update_action_item) mirrors the separate schema
    (ActionItemCompleteUpdate) and separate endpoint - this action
    happens far more often (every checkbox click) than editing text,
    so keeping it as its own simple, single-purpose operation matches
    how it's actually used.
    """
    item = get_action_item(db, item_id)
    if item is None:
        return None

    item.is_completed = is_completed
    db.commit()
    db.refresh(item)
    return item


def delete_action_item(db: Session, item_id: int) -> bool:
    """
    Deletes an action item. Returns True if found and deleted,
    False if no action item with this id existed.
    """
    item = get_action_item(db, item_id)
    if item is None:
        return False

    db.delete(item)
    db.commit()
    return True
