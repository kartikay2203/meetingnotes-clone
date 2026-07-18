/**
 * components/dashboard/MeetingCard.tsx
 *
 * Displays one meeting as a card on the dashboard (FR1), matching
 * the Fireflies-style card-row layout from Phase 6: title,
 * participant chips, date, and duration.
 */

import type { Meeting } from "@/lib/types";

interface MeetingCardProps {
  meeting: Meeting;
  onClick: () => void;
}

/**
 * Formats seconds into a short readable duration, e.g. 1800 -> "30 min".
 * A small local helper rather than a date library - our formatting
 * need is this one line, not worth adding a dependency for.
 */
function formatDuration(totalSeconds: number): string {
  const minutes = Math.round(totalSeconds / 60);
  return `${minutes} min`;
}

/**
 * Formats an ISO date string into "10 Jul 2026" style, using the
 * browser's built-in Intl API - no extra date library needed for
 * this single format.
 */
function formatDate(isoDateString: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(isoDateString));
}

export default function MeetingCard({ meeting, onClick }: MeetingCardProps) {
  return (
    <button
      onClick={onClick}
      className="flex w-full flex-col gap-2 rounded-xl border border-border bg-background p-4 text-left transition-shadow hover:shadow-md"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-text-primary">{meeting.title}</h3>
        <span className="text-sm text-text-muted">
          {formatDate(meeting.meeting_date)} · {formatDuration(meeting.duration_seconds)}
        </span>
      </div>

      {/* Participant chips - a small pill per participant name.
          Sliced to the first 4 so a meeting with many participants
          doesn't overflow the card; "+N" shows how many more there are. */}
      <div className="flex flex-wrap gap-2">
        {meeting.participants.slice(0, 4).map((name) => (
          <span
            key={name}
            className="rounded-full bg-accent-light px-2.5 py-0.5 text-xs font-medium text-accent"
          >
            {name}
          </span>
        ))}
        {meeting.participants.length > 4 && (
          <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-medium text-text-secondary">
            +{meeting.participants.length - 4}
          </span>
        )}
      </div>
    </button>
  );
}
