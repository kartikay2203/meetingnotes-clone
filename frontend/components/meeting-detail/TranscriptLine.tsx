"use client";

import type { TranscriptLine as TranscriptLineType } from "@/lib/types";

interface TranscriptLineProps {
  line: TranscriptLineType;
  isActive: boolean;
  searchQuery: string;
  onClick: (startTimeSeconds: number) => void;
}

/**
 * Formats seconds into "m:ss" for the timestamp label next to each
 * line, e.g. 125 -> "2:05". Duplicated from MediaPlayer's formatTime
 * intentionally - it's a single one-line function, and extracting it
 * into a shared utils file for just this would be more indirection
 * than the duplication it saves. If a third place needed this, that
 * would be the point to extract it into lib/.
 */
function formatTimestamp(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

/**
 * Splits a line's text around the search query and wraps the
 * matching portion in <mark> for highlighting (FR10). Returns the
 * plain text unchanged if there's no search query or no match.
 */
function highlightMatch(text: string, searchQuery: string) {
  if (!searchQuery.trim()) return text;

  const matchIndex = text.toLowerCase().indexOf(searchQuery.toLowerCase());
  if (matchIndex === -1) return text;

  const before = text.slice(0, matchIndex);
  const match = text.slice(matchIndex, matchIndex + searchQuery.length);
  const after = text.slice(matchIndex + searchQuery.length);

  return (
    <>
      {before}
      <mark className="rounded bg-accent-light text-accent">{match}</mark>
      {after}
    </>
  );
}

/**
 * components/meeting-detail/TranscriptLine.tsx
 *
 * Renders one line of a meeting's transcript - speaker name,
 * timestamp, and text. Clicking it seeks the media player (FR8);
 * isActive controls the highlight as the player passes this line's
 * timestamp during playback (FR9).
 */
export default function TranscriptLine({
  line,
  isActive,
  searchQuery,
  onClick,
}: TranscriptLineProps) {
  return (
    <button
      onClick={() => onClick(line.start_time_seconds)}
      className={`flex w-full gap-3 rounded-lg px-3 py-2 text-left transition-colors ${
        isActive ? "bg-accent-light" : "hover:bg-surface"
      }`}
    >
      <span className="w-12 shrink-0 pt-0.5 text-xs text-text-muted">
        {formatTimestamp(line.start_time_seconds)}
      </span>
      <div>
        <p
          className={`text-sm font-semibold ${
            isActive ? "text-accent" : "text-text-primary"
          }`}
        >
          {line.speaker_name}
        </p>
        <p className="text-sm text-text-secondary">
          {highlightMatch(line.text, searchQuery)}
        </p>
      </div>
    </button>
  );
}
