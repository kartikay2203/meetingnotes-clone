"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";

import MediaPlayer from "@/components/meeting-detail/MediaPlayer";
import TranscriptPanel from "@/components/meeting-detail/TranscriptPanel";
import SummaryPanel from "@/components/meeting-detail/SummaryPanel";
import KeyTopicsPanel from "@/components/meeting-detail/KeyTopicsPanel";
import ActionItemsPanel from "@/components/meeting-detail/ActionItemsPanel";

import { useMeetingPlayer } from "@/hooks/useMeetingPlayer";
import { getMeeting, updateMeeting, deleteMeeting } from "@/lib/api";
import type { MeetingDetail } from "@/lib/types";

/**
 * app/meetings/[meetingId]/page.tsx
 *
 * The Meeting Detail page (FR6-FR13, FR15, FR16) - the most
 * data-dense page in the app. Fetches the full meeting (transcript,
 * summary, key topics, action items) in one call, and wires together
 * every meeting-detail component built in the previous steps.
 */
export default function MeetingDetailPage() {
  // useParams() is Next.js's own hook for reading dynamic route
  // segments (here, the [meetingId] folder) inside a Client
  // Component. It's different from our custom useMeetingPlayer hook
  // - this one comes from Next.js itself.
  const params = useParams();
  const router = useRouter();
  const meetingId = Number(params.meetingId);

  const [meeting, setMeeting] = useState<MeetingDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Called once at this page level (not inside MediaPlayer or
  // TranscriptPanel) so both of those components can share the same
  // currentTime/seekTo state - see hooks/useMeetingPlayer.ts and
  // MediaPlayer.tsx for the full reasoning.
  const player = useMeetingPlayer();

  useEffect(() => {
    async function fetchMeeting() {
      setIsLoading(true);
      try {
        const data = await getMeeting(meetingId);
        setMeeting(data);
      } catch (error) {
        console.error("Failed to fetch meeting:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchMeeting();
  }, [meetingId]);

  async function handleEditTitle() {
    if (!meeting) return;

    // Simplification note: a full EditMeetingModal (mirroring
    // CreateMeetingModal's form pattern) would be the production
    // version of this. Using a native prompt() here keeps FR15
    // functional while avoiding near-duplicate modal code for a
    // single-field edit - it would be the next thing to build out
    // if this needed to look polished.
    const newTitle = window.prompt("Edit meeting title:", meeting.title);
    if (!newTitle || newTitle === meeting.title) return;

    const updated = await updateMeeting(meetingId, { title: newTitle });
    setMeeting({ ...meeting, title: updated.title });
  }

  async function handleDeleteMeeting() {
    if (!window.confirm("Delete this meeting? This cannot be undone.")) return;

    await deleteMeeting(meetingId);
    router.push("/");
  }

  if (isLoading) {
    return <p className="p-6 text-center text-sm text-text-muted">Loading meeting...</p>;
  }

  if (!meeting) {
    return (
      <p className="p-6 text-center text-sm text-text-muted">Meeting not found.</p>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Page-specific header - deliberately different from the
          Dashboard's Navbar, matching the Phase 6 wireframe for this
          page (back button + title + edit/delete, not a search bar). */}
      <header className="flex items-center justify-between border-b border-border bg-background px-6 py-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/")}
            className="text-text-secondary hover:text-text-primary"
            aria-label="Back to dashboard"
          >
            ←
          </button>
          <h1 className="text-lg font-semibold text-text-primary">{meeting.title}</h1>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleEditTitle}
            className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-text-secondary hover:bg-surface"
          >
            Edit
          </button>
          <button
            onClick={handleDeleteMeeting}
            className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-danger hover:bg-surface"
          >
            Delete
          </button>
        </div>
      </header>

      {/* Two-column layout per Phase 6 wireframe: player + transcript
          on the left (taller, primary focus), summary/topics/action
          items stacked on the right. */}
      <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="flex flex-col gap-4">
          <MediaPlayer
            audioRef={player.audioRef}
            audioUrl={meeting.audio_url}
            currentTime={player.currentTime}
            duration={player.duration}
            isPlaying={player.isPlaying}
            onTogglePlay={player.togglePlay}
            onSeek={player.seekTo}
          />
          <div className="min-h-[400px] flex-1">
            <TranscriptPanel
              lines={meeting.transcript_lines}
              activeLineId={player.getActiveLineId(meeting.transcript_lines)}
              onLineClick={player.seekTo}
            />
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <SummaryPanel summary={meeting.summary} />
          <KeyTopicsPanel keyTopics={meeting.key_topics} onTopicClick={player.seekTo} />
          <ActionItemsPanel
            meetingId={meeting.id}
            initialActionItems={meeting.action_items}
          />
        </div>
      </div>
    </div>
  );
}
