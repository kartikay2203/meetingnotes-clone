"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import type { TranscriptLine } from "@/lib/types";

/**
 * hooks/useMeetingPlayer.ts
 *
 * Encapsulates the logic for syncing a media player with a meeting's
 * transcript (FR8, FR9):
 *   - clicking a transcript line seeks the player to that timestamp
 *   - as the player plays, the currently-spoken transcript line is
 *     identified so the UI can highlight it
 *
 * This lives in its own hook (rather than inside MediaPlayer or
 * TranscriptPanel directly) because both of those components need
 * access to the same underlying state (currentTime, seekTo) -
 * putting it in one shared hook avoids duplicating this logic or
 * awkwardly passing a large amount of state through props between
 * sibling components.
 */
export function useMeetingPlayer() {
  // audioRef is attached to the actual <audio> element by whichever
  // component renders it (MediaPlayer). The hook uses this ref to
  // directly call play()/pause()/seek on the real HTML element,
  // since React doesn't have a built-in way to control media
  // playback other than through the DOM element itself.
  const audioRef = useRef<HTMLAudioElement>(null);

  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);

  // Attach event listeners to the audio element once it exists.
  // "timeupdate" fires repeatedly during playback (a few times per
  // second) - that's what keeps currentTime in sync with actual
  // playback position, which is what drives the active-line
  // highlight in the transcript.
  useEffect(() => {
    const audioElement = audioRef.current;
    if (!audioElement) return;

    function handleTimeUpdate() {
      if (!audioRef.current) return;
      setCurrentTime(audioRef.current.currentTime);
    }
    function handleLoadedMetadata() {
      if (!audioRef.current) return;
      setDuration(audioRef.current.duration);
    }
    function handlePlay() {
      setIsPlaying(true);
    }
    function handlePause() {
      setIsPlaying(false);
    }

    audioElement.addEventListener("timeupdate", handleTimeUpdate);
    audioElement.addEventListener("loadedmetadata", handleLoadedMetadata);
    audioElement.addEventListener("play", handlePlay);
    audioElement.addEventListener("pause", handlePause);

    // Cleanup: remove listeners when the component unmounts, so we
    // don't leak event handlers pointing at a DOM node that no
    // longer exists on the page.
    return () => {
      audioElement.removeEventListener("timeupdate", handleTimeUpdate);
      audioElement.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audioElement.removeEventListener("play", handlePlay);
      audioElement.removeEventListener("pause", handlePause);
    };
  }, []);

  /**
   * Moves playback to a specific timestamp. This is what runs when
   * the user clicks a transcript line (FR8) or a key topic marker.
   * useCallback keeps this function reference stable across
   * re-renders, which matters because TranscriptPanel will pass this
   * down to many TranscriptLine children - a stable function avoids
   * those children re-rendering unnecessarily every time the parent
   * re-renders.
   */
  const seekTo = useCallback((seconds: number) => {
    const audioElement = audioRef.current;
    if (!audioElement) return;
    audioElement.currentTime = seconds;
    // play() returns a Promise that rejects if the browser blocks
    // it (e.g. autoplay restrictions). We catch that rejection so it
    // doesn't surface as an unhandled promise rejection in the
    // console - clicking a transcript line should still visually
    // seek even if playback itself can't start for some reason.
    audioElement.play().catch((error) => {
      console.warn("Playback could not start:", error);
    });
  }, []);

  function togglePlay() {
    const audioElement = audioRef.current;
    if (!audioElement) return;
    if (isPlaying) {
      audioElement.pause();
    } else {
      audioElement.play();
    }
  }

  /**
   * Given the meeting's transcript lines (already sorted by
   * start_time_seconds - our backend guarantees this ordering),
   * returns the id of the line that is currently "active" - the
   * last line whose timestamp has already passed. This powers the
   * highlight described in FR9.
   *
   * Returns null if there are no lines, or playback hasn't reached
   * the first line yet.
   */
  function getActiveLineId(lines: TranscriptLine[]): number | null {
    let activeId: number | null = null;

    for (const line of lines) {
      if (line.start_time_seconds <= currentTime) {
        activeId = line.id;
      } else {
        break; // lines are sorted, so no later line can be active either
      }
    }

    return activeId;
  }

  return {
    audioRef,
    currentTime,
    duration,
    isPlaying,
    seekTo,
    togglePlay,
    getActiveLineId,
  };
}
