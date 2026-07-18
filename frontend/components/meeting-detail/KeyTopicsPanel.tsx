"use client";

import type { KeyTopic } from "@/lib/types";

interface KeyTopicsPanelProps {
  keyTopics: KeyTopic[];
  onTopicClick: (startTimeSeconds: number) => void;
}

function formatTimestamp(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

/**
 * components/meeting-detail/KeyTopicsPanel.tsx
 *
 * Displays the meeting's key topics / chapter outline (FR13).
 * Clicking a topic seeks the player to that point, using the exact
 * same onTopicClick(startTimeSeconds) pattern as TranscriptLine's
 * onClick - both ultimately call the same seekTo function from
 * useMeetingPlayer, just triggered from a different UI element.
 */
export default function KeyTopicsPanel({ keyTopics, onTopicClick }: KeyTopicsPanelProps) {
  if (keyTopics.length === 0) {
    return null; // nothing meaningful to show - simplest way to
                 // avoid rendering an empty, oddly-titled box
  }

  return (
    <div className="rounded-xl border border-border bg-background p-4">
      <h3 className="mb-2 text-sm font-semibold text-text-primary">Key Topics</h3>
      <ul className="flex flex-col gap-1">
        {keyTopics.map((topic) => (
          <li key={topic.id}>
            <button
              onClick={() => onTopicClick(topic.start_time_seconds)}
              className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm text-text-secondary hover:bg-surface hover:text-accent"
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
              <span className="w-10 shrink-0 text-xs text-text-muted">
                {formatTimestamp(topic.start_time_seconds)}
              </span>
              {topic.title}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
