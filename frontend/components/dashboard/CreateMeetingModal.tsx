/**
 * components/dashboard/CreateMeetingModal.tsx
 *
 * The "New Meeting" form (FR14). Supports creating a meeting with
 * just metadata, or with a transcript provided either by pasting
 * text directly or uploading a .txt file - both paths end up filling
 * the same transcriptText state, which keeps the rest of the
 * component (and the final submit payload) simple.
 */

"use client";

import { useState } from "react";
import type { MeetingCreateInput } from "@/lib/types";

interface CreateMeetingModalProps {
  onClose: () => void;
  onCreate: (data: MeetingCreateInput) => void;
}

export default function CreateMeetingModal({
  onClose,
  onCreate,
}: CreateMeetingModalProps) {
  const [title, setTitle] = useState("");
  const [meetingDate, setMeetingDate] = useState("");
  const [participantsText, setParticipantsText] = useState("");
  const [transcriptSource, setTranscriptSource] = useState<"paste" | "upload">("paste");
  const [transcriptText, setTranscriptText] = useState("");

  /**
   * Reads an uploaded .txt file's content into transcriptText, using
   * the browser's built-in FileReader API. Uploading and pasting
   * both end up populating the exact same state variable, so the
   * rest of the form (and the submit handler below) doesn't need to
   * know or care which path the user chose.
   */
  function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setTranscriptText(reader.result as string);
    };
    reader.readAsText(file);
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    // Split the comma-separated participants text into a clean
    // array, trimming whitespace and dropping any empty entries
    // (e.g. from a trailing comma).
    const participants = participantsText
      .split(",")
      .map((name) => name.trim())
      .filter((name) => name.length > 0);

    onCreate({
      title,
      meeting_date: new Date(meetingDate).toISOString(),
      participants,
      transcript_text: transcriptText || undefined,
    });
  }

  return (
    // Fixed overlay covering the whole screen, with the modal
    // centered on top - a standard modal pattern implemented with
    // plain Tailwind utility classes, no modal library needed.
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-xl bg-background p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-text-primary">New Meeting</h2>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-text-primary"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-text-secondary">
              Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-accent"
              placeholder="e.g. Sprint Planning"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-text-secondary">
              Date
            </label>
            <input
              type="datetime-local"
              required
              value={meetingDate}
              onChange={(e) => setMeetingDate(e.target.value)}
              className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-accent"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-text-secondary">
              Participants (comma-separated)
            </label>
            <input
              type="text"
              value={participantsText}
              onChange={(e) => setParticipantsText(e.target.value)}
              className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-accent"
              placeholder="Rahul, Priya"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-text-secondary">
              Transcript source
            </label>
            <div className="mb-2 flex gap-4 text-sm text-text-primary">
              <label className="flex items-center gap-1.5">
                <input
                  type="radio"
                  checked={transcriptSource === "paste"}
                  onChange={() => setTranscriptSource("paste")}
                />
                Paste text
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="radio"
                  checked={transcriptSource === "upload"}
                  onChange={() => setTranscriptSource("upload")}
                />
                Upload file
              </label>
            </div>

            {transcriptSource === "paste" ? (
              <textarea
                value={transcriptText}
                onChange={(e) => setTranscriptText(e.target.value)}
                rows={5}
                placeholder={"Rahul: Let's start the meeting\nPriya: Sounds good..."}
                className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-accent"
              />
            ) : (
              <input
                type="file"
                accept=".txt"
                onChange={handleFileUpload}
                className="w-full text-sm text-text-secondary"
              />
            )}
          </div>

          <div className="mt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-text-secondary hover:bg-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover"
            >
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
