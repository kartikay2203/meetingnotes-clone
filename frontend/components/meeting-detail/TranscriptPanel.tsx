"use client";

import { useState, useMemo } from "react";
import type { TranscriptLine as TranscriptLineType } from "@/lib/types";
import TranscriptLine from "./TranscriptLine";

interface TranscriptPanelProps {
  lines: TranscriptLineType[];
  activeLineId: number | null;
  onLineClick: (startTimeSeconds: number) => void;
}

/**
 * components/meeting-detail/TranscriptPanel.tsx
 *
 * Container for the full transcript: a search box (FR10) plus the
 * scrollable list of TranscriptLine components.
 *
 * Search here is filtered entirely on the client, not via an API
 * call - unlike the Dashboard's search, the full transcript is
 * already loaded on the page (nested inside MeetingDetailOut), so
 * there's no need to ask the backend again; we already have
 * everything required to filter locally.
 */
export default function TranscriptPanel({
  lines,
  activeLineId,
  onLineClick,
}: TranscriptPanelProps) {
  const [searchQuery, setSearchQuery] = useState("");

  // useMemo avoids re-filtering the entire transcript on every
  // render (e.g. when activeLineId changes many times per second
  // during playback) - it only recomputes when lines or searchQuery
  // actually change.
  const filteredLines = useMemo(() => {
    if (!searchQuery.trim()) return lines;
    return lines.filter((line) =>
      line.text.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [lines, searchQuery]);

  return (
    <div className="flex h-full flex-col rounded-xl border border-border bg-background">
      <div className="border-b border-border p-3">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search transcript..."
          className="w-full rounded-lg border border-border bg-surface px-3 py-1.5 text-sm focus:border-accent"
        />
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {filteredLines.length === 0 ? (
          <p className="py-8 text-center text-sm text-text-muted">
            No matching lines found.
          </p>
        ) : (
          filteredLines.map((line) => (
            <TranscriptLine
              key={line.id}
              line={line}
              isActive={line.id === activeLineId}
              searchQuery={searchQuery}
              onClick={onLineClick}
            />
          ))
        )}
      </div>
    </div>
  );
}
