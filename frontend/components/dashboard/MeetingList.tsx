/**
 * components/dashboard/MeetingList.tsx
 *
 * Renders a list of MeetingCards, or a friendly empty state if there
 * are none. Kept separate from MeetingCard so each component has one
 * job: MeetingCard knows how to display ONE meeting, MeetingList
 * knows how to display MANY (including the "there are zero" case).
 */

import type { Meeting } from "@/lib/types";
import MeetingCard from "./MeetingCard";

interface MeetingListProps {
  meetings: Meeting[];
  onMeetingClick: (meetingId: number) => void;
}

export default function MeetingList({ meetings, onMeetingClick }: MeetingListProps) {
  if (meetings.length === 0) {
    // Empty state as an "invitation to act" (per our design
    // guidance), not just a blank area - tells the person what to do
    // next instead of leaving them guessing why the page looks empty.
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-24 text-center">
        <span className="text-4xl">📭</span>
        <p className="font-medium text-text-primary">No meetings found</p>
        <p className="text-sm text-text-secondary">
          Try a different search, or create your first meeting to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {meetings.map((meeting) => (
        <MeetingCard
          key={meeting.id}
          meeting={meeting}
          onClick={() => onMeetingClick(meeting.id)}
        />
      ))}
    </div>
  );
}
