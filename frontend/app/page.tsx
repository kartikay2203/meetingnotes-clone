"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

import Navbar from "@/components/layout/Navbar";
import MeetingList from "@/components/dashboard/MeetingList";
import CreateMeetingModal from "@/components/dashboard/CreateMeetingModal";

import { getMeetings, createMeeting } from "@/lib/api";
import type { Meeting, MeetingCreateInput } from "@/lib/types";

/**
 * app/page.tsx
 *
 * The Dashboard page (route: "/"). This is the "container" for the
 * dashboard feature - it owns all the state and API calls, and hands
 * plain data + callback props down to Navbar, MeetingList, and
 * CreateMeetingModal, which stay purely presentational.
 */
export default function DashboardPage() {
  const router = useRouter();

  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [searchValue, setSearchValue] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Fetches meetings from the backend, applying the current search
   * text. Runs once when the page first loads (searchValue is ""),
   * and again every time searchValue changes.
   *
   * Simplicity trade-off: this fires a new request on every
   * keystroke, with no debouncing. A production app would typically
   * wait ~300ms after the user stops typing before searching, to
   * avoid firing a request per character. We're keeping this simple
   * for now - debouncing could be added later as a small, isolated
   * change to just this effect.
   */
  useEffect(() => {
    async function fetchMeetings() {
      setIsLoading(true);
      try {
        const data = await getMeetings(
          searchValue ? { search: searchValue } : undefined
        );
        setMeetings(data);
      } catch (error) {
        console.error("Failed to fetch meetings:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchMeetings();
  }, [searchValue]);

  /**
   * Called when the CreateMeetingModal form is submitted. Creates
   * the meeting via the API, then re-fetches the list so the new
   * meeting appears immediately, and closes the modal.
   */
  async function handleCreateMeeting(data: MeetingCreateInput) {
    try {
      await createMeeting(data);
      setIsModalOpen(false);

      // Re-fetch with the current search text (usually empty right
      // after creating) so the new meeting shows up in the list.
      const updated = await getMeetings(
        searchValue ? { search: searchValue } : undefined
      );
      setMeetings(updated);
    } catch (error) {
      console.error("Failed to create meeting:", error);
      // In a fuller version, we'd show a toast notification here
      // (FR20) instead of only logging to the console.
    }
  }

  function handleMeetingClick(meetingId: number) {
    router.push(`/meetings/${meetingId}`);
  }

  return (
    <div className="flex h-full flex-col">
      <Navbar
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onNewMeetingClick={() => setIsModalOpen(true)}
      />

      <div className="flex-1 overflow-y-auto px-6 py-6">
        {isLoading ? (
          <p className="py-24 text-center text-sm text-text-muted">
            Loading meetings...
          </p>
        ) : (
          <MeetingList meetings={meetings} onMeetingClick={handleMeetingClick} />
        )}
      </div>

      {isModalOpen && (
        <CreateMeetingModal
          onClose={() => setIsModalOpen(false)}
          onCreate={handleCreateMeeting}
        />
      )}
    </div>
  );
}
