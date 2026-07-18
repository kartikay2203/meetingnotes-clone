/**
 * lib/types.ts
 *
 * TypeScript interfaces mirroring the backend's Pydantic schemas
 * (backend/app/schemas/). Every component that fetches or displays
 * meeting data imports its shape from here, instead of each
 * component guessing its own shape - this keeps the frontend and
 * backend "data contract" consistent and makes future backend
 * changes easy to trace (find the matching interface here, update
 * it, TypeScript will flag every place that breaks).
 *
 * Field names deliberately use snake_case (matching Python/JSON),
 * not the usual TypeScript camelCase convention. This is a
 * deliberate simplicity choice: our backend's JSON responses use
 * snake_case field names (e.g. "meeting_date"), and renaming them to
 * camelCase here would mean writing a conversion step on every
 * single API call. Keeping names identical on both sides avoids
 * that extra transformation layer entirely.
 */

// ---------------------------------------------------------------
// Response shapes (what the backend sends back)
// ---------------------------------------------------------------

/**
 * Mirrors schemas/transcript_line.py -> TranscriptLineOut
 */
export interface TranscriptLine {
  id: number;
  speaker_name: string;
  start_time_seconds: number;
  text: string;
}

/**
 * Mirrors schemas/summary.py -> SummaryOut
 */
export interface Summary {
  overview_text: string;
}

/**
 * Mirrors schemas/key_topic.py -> KeyTopicOut
 */
export interface KeyTopic {
  id: number;
  title: string;
  start_time_seconds: number;
}

/**
 * Mirrors schemas/action_item.py -> ActionItemOut
 */
export interface ActionItem {
  id: number;
  text: string;
  assignee: string | null;
  is_completed: boolean;
  created_at: string; // ISO date string - JSON has no native Date type
}

/**
 * Mirrors schemas/meeting.py -> MeetingListOut
 * Used for the dashboard's meeting cards (lightweight - no
 * transcript/summary/action items included).
 */
export interface Meeting {
  id: number;
  title: string;
  meeting_date: string; // ISO date string
  duration_seconds: number;
  participants: string[];
}

/**
 * Mirrors schemas/meeting.py -> MeetingDetailOut
 * Used for the meeting detail page - includes everything needed to
 * render transcript, summary, key topics, and action items in one
 * fetch (matching our "one call, not five" API design decision).
 */
export interface MeetingDetail {
  id: number;
  title: string;
  meeting_date: string;
  duration_seconds: number;
  audio_url: string | null;
  participants: string[];
  transcript_lines: TranscriptLine[];
  summary: Summary | null;
  key_topics: KeyTopic[];
  action_items: ActionItem[];
}

// ---------------------------------------------------------------
// Request shapes (what the frontend sends to the backend)
// ---------------------------------------------------------------

/**
 * Mirrors schemas/meeting.py -> MeetingCreate
 * Sent when submitting the "Create Meeting" modal.
 */
export interface MeetingCreateInput {
  title: string;
  meeting_date: string;
  participants: string[];
  transcript_text?: string;
}

/**
 * Mirrors schemas/meeting.py -> MeetingUpdate
 * Sent when submitting the "Edit Meeting" modal. All fields optional
 * since the client only sends what actually changed.
 */
export interface MeetingUpdateInput {
  title?: string;
  participants?: string[];
}

/**
 * Mirrors schemas/action_item.py -> ActionItemCreate
 */
export interface ActionItemCreateInput {
  text: string;
  assignee?: string;
}

/**
 * Mirrors schemas/action_item.py -> ActionItemUpdate
 */
export interface ActionItemUpdateInput {
  text?: string;
  assignee?: string;
}