/**
 * lib/api.ts
 *
 * Every fetch() call to our FastAPI backend lives in this one file.
 * Components never call fetch() directly - they import functions
 * from here instead. This means: if the backend URL changes (local
 * -> deployed), we update it in exactly one place, and every
 * component automatically gets typed responses instead of "any".
 */

import type {
  Meeting,
  MeetingDetail,
  MeetingCreateInput,
  MeetingUpdateInput,
  TranscriptLine,
  ActionItem,
  ActionItemCreateInput,
  ActionItemUpdateInput,
} from "./types";

// The backend's base URL. NEXT_PUBLIC_ prefix is required by Next.js
// for any environment variable that needs to be readable in the
// browser (not just on the server) - without it, this value would
// be undefined in client components. The fallback lets local
// development work immediately without needing a .env file.
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

/**
 * Shared response handler used by every function below.
 *
 * Why this exists: fetch() does NOT throw an error for HTTP error
 * statuses like 404 or 422 - it only throws for network failures
 * (e.g. server unreachable). Without this check, a 404 response
 * would silently continue and crash later trying to read data that
 * doesn't exist. This function centralizes that check so every API
 * call gets consistent error handling for free.
 */
async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    // FastAPI's error responses have the shape { "detail": "..." }
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.detail || `Request failed with status ${response.status}`);
  }

  // A 204 No Content response (used by our DELETE endpoints) has no
  // body to parse - trying to call .json() on it would throw.
  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

// ---------------------------------------------------------------
// Meetings
// ---------------------------------------------------------------

/**
 * Fetches the dashboard's meeting list, with optional search/filter
 * parameters (FR1-FR4). Matches GET /api/meetings.
 */
export async function getMeetings(params?: {
  search?: string;
  participant?: string;
  from_date?: string;
  to_date?: string;
}): Promise<Meeting[]> {
  const queryString = params
    ? "?" + new URLSearchParams(params as Record<string, string>).toString()
    : "";
  const response = await fetch(`${API_BASE_URL}/api/meetings/${queryString}`);
  return handleResponse<Meeting[]>(response);
}

/**
 * Fetches full detail for one meeting (FR6-FR13).
 * Matches GET /api/meetings/{id}.
 */
export async function getMeeting(meetingId: number): Promise<MeetingDetail> {
  const response = await fetch(`${API_BASE_URL}/api/meetings/${meetingId}`);
  return handleResponse<MeetingDetail>(response);
}

/**
 * Creates a new meeting (FR14). Matches POST /api/meetings.
 */
export async function createMeeting(data: MeetingCreateInput): Promise<MeetingDetail> {
  const response = await fetch(`${API_BASE_URL}/api/meetings/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse<MeetingDetail>(response);
}

/**
 * Edits a meeting's metadata (FR15). Matches PUT /api/meetings/{id}.
 */
export async function updateMeeting(
  meetingId: number,
  data: MeetingUpdateInput
): Promise<MeetingDetail> {
  const response = await fetch(`${API_BASE_URL}/api/meetings/${meetingId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse<MeetingDetail>(response);
}

/**
 * Deletes a meeting (FR16). Matches DELETE /api/meetings/{id}.
 */
export async function deleteMeeting(meetingId: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/meetings/${meetingId}`, {
    method: "DELETE",
  });
  return handleResponse<void>(response);
}

// ---------------------------------------------------------------
// Transcript
// ---------------------------------------------------------------

/**
 * Fetches transcript lines for a meeting, optionally filtered by a
 * search term (FR10). Matches GET /api/meetings/{id}/transcript.
 */
export async function getTranscript(
  meetingId: number,
  searchQuery?: string
): Promise<TranscriptLine[]> {
  const queryString = searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : "";
  const response = await fetch(
    `${API_BASE_URL}/api/meetings/${meetingId}/transcript${queryString}`
  );
  return handleResponse<TranscriptLine[]>(response);
}

// ---------------------------------------------------------------
// Action Items
// ---------------------------------------------------------------

/**
 * Adds a new action item to a meeting (FR17).
 * Matches POST /api/meetings/{meetingId}/action-items.
 */
export async function createActionItem(
  meetingId: number,
  data: ActionItemCreateInput
): Promise<ActionItem> {
  const response = await fetch(`${API_BASE_URL}/api/meetings/${meetingId}/action-items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse<ActionItem>(response);
}

/**
 * Edits an action item's text/assignee (FR17).
 * Matches PUT /api/action-items/{id}.
 */
export async function updateActionItem(
  itemId: number,
  data: ActionItemUpdateInput
): Promise<ActionItem> {
  const response = await fetch(`${API_BASE_URL}/api/action-items/${itemId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse<ActionItem>(response);
}

/**
 * Toggles an action item's completed state (FR17) - what the
 * checkbox in the UI calls. Matches
 * PATCH /api/action-items/{id}/complete.
 */
export async function toggleActionItemComplete(
  itemId: number,
  isCompleted: boolean
): Promise<ActionItem> {
  const response = await fetch(`${API_BASE_URL}/api/action-items/${itemId}/complete`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ is_completed: isCompleted }),
  });
  return handleResponse<ActionItem>(response);
}

/**
 * Deletes an action item (FR17).
 * Matches DELETE /api/action-items/{id}.
 */
export async function deleteActionItem(itemId: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/action-items/${itemId}`, {
    method: "DELETE",
  });
  return handleResponse<void>(response);
}