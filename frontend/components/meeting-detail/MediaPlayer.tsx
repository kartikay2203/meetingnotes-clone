"use client";

import type { RefObject } from "react";

interface MediaPlayerProps {
  audioRef: RefObject<HTMLAudioElement | null>;
  audioUrl: string | null;
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onSeek: (seconds: number) => void;
}

/**
 * Formats seconds into "m:ss" display format, e.g. 125 -> "2:05".
 * padStart ensures seconds always show two digits (5 -> "05").
 */
function formatTime(totalSeconds: number): string {
  if (!isFinite(totalSeconds)) return "0:00";
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

/**
 * components/meeting-detail/MediaPlayer.tsx
 *
 * Renders the audio element (FR7) and custom playback controls: a
 * play/pause button, a seek bar, and elapsed/total time. This
 * component is entirely driven by props - all of its actual state
 * (currentTime, isPlaying, etc.) lives in the useMeetingPlayer hook,
 * called once at the page level and shared with TranscriptPanel too.
 */
export default function MediaPlayer({
  audioRef,
  audioUrl,
  currentTime,
  duration,
  isPlaying,
  onTogglePlay,
  onSeek,
}: MediaPlayerProps) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      {/* The real <audio> element. hidden because we're building our
          own play/pause button and seek bar below instead of using
          the browser's default player UI - but the element itself
          still needs to exist in the DOM for audioRef to control it. */}
      <audio ref={audioRef} src={audioUrl ?? undefined} hidden />

      <div className="flex items-center gap-4">
        <button
          onClick={onTogglePlay}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-white hover:bg-accent-hover"
          aria-label={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? "⏸" : "▶"}
        </button>

        <span className="w-12 shrink-0 text-sm text-text-secondary">
          {formatTime(currentTime)}
        </span>

        {/* Seek bar - a native range input. Its value is driven by
            currentTime (controlled), and dragging it calls onSeek
            with the new position. Using a native <input type="range">
            instead of a custom-built slider keeps this accessible
            (keyboard-operable, screen-reader friendly) for free. */}
        <input
          type="range"
          min={0}
          max={duration || 0}
          value={currentTime}
          onChange={(e) => onSeek(Number(e.target.value))}
          className="h-1.5 flex-1 accent-accent"
        />

        <span className="w-12 shrink-0 text-sm text-text-secondary">
          {formatTime(duration)}
        </span>
      </div>

      {!audioUrl && (
        <p className="mt-2 text-xs text-text-muted">
          No audio file attached to this meeting - showing a placeholder player.
        </p>
      )}
    </div>
  );
}
