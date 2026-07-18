"use client";

import type { Summary } from "@/lib/types";

interface SummaryPanelProps {
  summary: Summary | null;
}

/**
 * components/meeting-detail/SummaryPanel.tsx
 *
 * Displays the meeting's summary (FR11). summary is nullable because
 * a meeting created without a transcript has no summary generated
 * yet (see schemas/meeting.py -> MeetingDetailOut, Optional[SummaryOut]).
 */
export default function SummaryPanel({ summary }: SummaryPanelProps) {
  return (
    <div className="rounded-xl border border-border bg-background p-4">
      <h3 className="mb-2 text-sm font-semibold text-text-primary">
        Meeting Summary
      </h3>
      {summary ? (
        <p className="text-sm leading-relaxed text-text-secondary">
          {summary.overview_text}
        </p>
      ) : (
        <p className="text-sm text-text-muted">
          No summary available for this meeting yet.
        </p>
      )}
    </div>
  );
}
