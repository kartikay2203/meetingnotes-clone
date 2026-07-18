"use client";

import { useState } from "react";
import type { ActionItem } from "@/lib/types";
import {
  createActionItem,
  updateActionItem,
  toggleActionItemComplete,
  deleteActionItem,
} from "@/lib/api";

interface ActionItemsPanelProps {
  meetingId: number;
  initialActionItems: ActionItem[];
}

/**
 * components/meeting-detail/ActionItemsPanel.tsx
 *
 * Full CRUD for a meeting's action items (FR12, FR17): list, add,
 * edit, mark complete, delete. Unlike most other components in this
 * project, this one owns its data lifecycle directly - it calls
 * lib/api.ts functions itself rather than receiving callback props
 * from the parent page, because action items are a genuinely
 * self-contained feature that no sibling component needs to know
 * about.
 */
export default function ActionItemsPanel({
  meetingId,
  initialActionItems,
}: ActionItemsPanelProps) {
  const [actionItems, setActionItems] = useState<ActionItem[]>(initialActionItems);

  const [isAddingItem, setIsAddingItem] = useState(false);
  const [newItemText, setNewItemText] = useState("");
  const [newItemAssignee, setNewItemAssignee] = useState("");

  const [editingItemId, setEditingItemId] = useState<number | null>(null);
  const [editText, setEditText] = useState("");

  async function handleAddItem(event: React.FormEvent) {
    event.preventDefault();
    if (!newItemText.trim()) return;

    const created = await createActionItem(meetingId, {
      text: newItemText,
      assignee: newItemAssignee || undefined,
    });

    setActionItems([...actionItems, created]);
    setNewItemText("");
    setNewItemAssignee("");
    setIsAddingItem(false);
  }

  async function handleToggleComplete(item: ActionItem) {
    const updated = await toggleActionItemComplete(item.id, !item.is_completed);
    // Replace just this one item in the list with the updated
    // version returned by the API, leaving every other item as-is.
    setActionItems(actionItems.map((i) => (i.id === updated.id ? updated : i)));
  }

  function startEditing(item: ActionItem) {
    setEditingItemId(item.id);
    setEditText(item.text);
  }

  async function handleSaveEdit(itemId: number) {
    const updated = await updateActionItem(itemId, { text: editText });
    setActionItems(actionItems.map((i) => (i.id === updated.id ? updated : i)));
    setEditingItemId(null);
  }

  async function handleDelete(itemId: number) {
    await deleteActionItem(itemId);
    setActionItems(actionItems.filter((i) => i.id !== itemId));
  }

  return (
    <div className="rounded-xl border border-border bg-background p-4">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-text-primary">Action Items</h3>
        <button
          onClick={() => setIsAddingItem(true)}
          className="text-sm font-medium text-accent hover:text-accent-hover"
        >
          + Add
        </button>
      </div>

      {isAddingItem && (
        <form
          onSubmit={handleAddItem}
          className="mb-3 flex flex-col gap-2 rounded-lg bg-surface p-3"
        >
          <input
            type="text"
            autoFocus
            required
            value={newItemText}
            onChange={(e) => setNewItemText(e.target.value)}
            placeholder="What needs to be done?"
            className="rounded-lg border border-border px-2.5 py-1.5 text-sm focus:border-accent"
          />
          <input
            type="text"
            value={newItemAssignee}
            onChange={(e) => setNewItemAssignee(e.target.value)}
            placeholder="Assignee (optional)"
            className="rounded-lg border border-border px-2.5 py-1.5 text-sm focus:border-accent"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAddingItem(false)}
              className="rounded-lg px-3 py-1 text-xs font-medium text-text-secondary hover:bg-background"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-accent px-3 py-1 text-xs font-medium text-white hover:bg-accent-hover"
            >
              Add
            </button>
          </div>
        </form>
      )}

      {actionItems.length === 0 ? (
        <p className="py-4 text-center text-sm text-text-muted">
          No action items yet.
        </p>
      ) : (
        <ul className="flex flex-col gap-1">
          {actionItems.map((item) => (
            <li
              key={item.id}
              className="flex items-start gap-2 rounded-lg px-2 py-1.5 hover:bg-surface"
            >
              <input
                type="checkbox"
                checked={item.is_completed}
                onChange={() => handleToggleComplete(item)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-accent"
              />

              <div className="flex-1">
                {editingItemId === item.id ? (
                  <input
                    type="text"
                    autoFocus
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSaveEdit(item.id)}
                    onBlur={() => handleSaveEdit(item.id)}
                    className="w-full rounded border border-accent px-1.5 py-0.5 text-sm"
                  />
                ) : (
                  <p
                    className={`text-sm ${
                      item.is_completed
                        ? "text-text-muted line-through"
                        : "text-text-primary"
                    }`}
                  >
                    {item.text}
                  </p>
                )}
                {item.assignee && (
                  <p className="text-xs text-text-muted">{item.assignee}</p>
                )}
              </div>

              <div className="flex shrink-0 gap-2 text-xs">
                <button
                  onClick={() => startEditing(item)}
                  className="text-text-muted hover:text-accent"
                  aria-label="Edit"
                >
                  ✎
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="text-text-muted hover:text-danger"
                  aria-label="Delete"
                >
                  🗑
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
