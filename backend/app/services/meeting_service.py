"""
services/meeting_service.py

Contains all business logic related to meetings. Routers call these
functions instead of talking to the database directly - this keeps
routers thin (HTTP-only concerns) and makes this logic reusable
elsewhere (e.g. the seed script also calls create_meeting()).
"""

from datetime import datetime
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.models.meeting import Meeting
from app.models.participant import Participant
from app.models.transcript_line import TranscriptLine
from app.models.summary import Summary
from app.models.key_topic import KeyTopic
from app.schemas.meeting import MeetingCreate, MeetingUpdate


# ---------------------------------------------------------------
# Public functions - these are what routers call.
# ---------------------------------------------------------------


def create_meeting(db: Session, meeting_data: MeetingCreate) -> Meeting:
    """
    Creates a new meeting, including:
    - linking it to participants (find-or-create by name)
    - splitting pasted/uploaded transcript text into TranscriptLine rows
    - generating a mock summary and key topics from that transcript

    This single function implements FR14 (create meeting) end to end,
    regardless of whether the client sent transcript_text or not.
    """

    # Step 1: create the base Meeting row with just its metadata.
    new_meeting = Meeting(
        title=meeting_data.title,
        meeting_date=meeting_data.meeting_date,
        duration_seconds=0,  # updated below if a transcript is provided
    )

    # Add the new meeting to the session immediately, before linking
    # any related objects to it. This fixes a SQLAlchemy warning that
    # occurs when relationships (like participants) are attached to
    # an object the session isn't tracking yet - the meeting doesn't
    # need to be saved to the database yet, just registered with the
    # session so SQLAlchemy can correctly track its relationships.
    db.add(new_meeting)

    # Step 2: attach participants, using find-or-create so the same
    # name is never duplicated across meetings (see helper below).
    for name in meeting_data.participants:
        participant = _get_or_create_participant(db, name)
        new_meeting.participants.append(participant)

    # Step 3: if transcript text was provided, parse it into lines,
    # generate a mock summary + key topics, and estimate duration
    # from the last line's timestamp.
    if meeting_data.transcript_text:
        parsed_lines = _parse_transcript_text(meeting_data.transcript_text)

        for speaker, timestamp, text in parsed_lines:
            new_meeting.transcript_lines.append(
                TranscriptLine(
                    speaker_name=speaker,
                    start_time_seconds=timestamp,
                    text=text,
                )
            )

        if parsed_lines:
            # Duration = timestamp of the last line + a small buffer,
            # since we don't have a real audio file to measure from.
            new_meeting.duration_seconds = int(parsed_lines[-1][1]) + 15

        overview_text, topic_titles = _generate_mock_summary_and_topics(parsed_lines)

        new_meeting.summary = Summary(overview_text=overview_text)

        for title, timestamp in topic_titles:
            new_meeting.key_topics.append(
                KeyTopic(title=title, start_time_seconds=timestamp)
            )

    # Step 4: save everything in one transaction. new_meeting was
    # already registered with the session in Step 1 above, and
    # because we built all the related objects using relationship
    # attributes (new_meeting.transcript_lines.append(...), etc.)
    # instead of creating them separately, committing now saves the
    # meeting AND all of its children together.
    db.commit()
    db.refresh(new_meeting)

    return new_meeting


def get_meeting(db: Session, meeting_id: int) -> Meeting | None:
    """
    Fetches a single meeting by id, with all its related data
    (transcript lines, summary, key topics, action items, participants)
    already loaded, ready to be returned as a MeetingDetailOut.

    Returns None if no meeting with this id exists - the router is
    responsible for turning that into a 404 response.
    """
    return db.query(Meeting).filter(Meeting.id == meeting_id).first()


def list_meetings(
    db: Session,
    search: str | None = None,
    participant: str | None = None,
    from_date: datetime | None = None,
    to_date: datetime | None = None,
) -> list[Meeting]:
    """
    Returns meetings for the dashboard, always sorted by most recent
    first (FR4). Supports optional search/filter parameters (FR2, FR3).

    We build the query step by step, only adding filters that were
    actually requested - this keeps a single function covering
    "list all meetings" and "list filtered meetings" without
    duplicating query logic.
    """
    query = db.query(Meeting)

    if search:
        # Search by title OR by a participant's name matching the
        # search text (FR2: "search by title, date, or participant").
        query = query.join(Meeting.participants, isouter=True).filter(
            or_(
                Meeting.title.ilike(f"%{search}%"),
                Participant.name.ilike(f"%{search}%"),
            )
        )

    if participant:
        query = query.join(Meeting.participants).filter(
            Participant.name.ilike(f"%{participant}%")
        )

    if from_date:
        query = query.filter(Meeting.meeting_date >= from_date)

    if to_date:
        query = query.filter(Meeting.meeting_date <= to_date)

    # .distinct() avoids duplicate rows that can appear when we JOIN
    # through participants (a meeting with 3 matching participants
    # would otherwise appear 3 times).
    return query.order_by(Meeting.meeting_date.desc()).distinct().all()


def get_transcript_lines(
    db: Session, meeting_id: int, search: str | None = None
) -> list[TranscriptLine]:
    """
    Fetches transcript lines for a meeting, optionally filtered by a
    search term (FR10). Kept separate from get_meeting() so the
    frontend's transcript search box can query just this, without
    re-fetching the entire meeting payload (summary, action items,
    etc.) on every keystroke.
    """
    query = db.query(TranscriptLine).filter(TranscriptLine.meeting_id == meeting_id)

    if search:
        query = query.filter(TranscriptLine.text.ilike(f"%{search}%"))

    return query.order_by(TranscriptLine.start_time_seconds).all()


def update_meeting(
    db: Session, meeting_id: int, meeting_data: MeetingUpdate
) -> Meeting | None:
    """
    Updates only a meeting's metadata (title, participants) - FR15.
    Does NOT touch transcript, summary, or action items; those have
    their own update paths (action items) or are not editable after
    creation (transcript/summary, per Phase 4's scope).
    """
    meeting = get_meeting(db, meeting_id)
    if meeting is None:
        return None

    if meeting_data.title is not None:
        meeting.title = meeting_data.title

    if meeting_data.participants is not None:
        # Replace the participant list entirely with the new one.
        # Simpler to reason about than trying to compute a diff
        # (which names were added/removed) - acceptable at this scale.
        meeting.participants = [
            _get_or_create_participant(db, name) for name in meeting_data.participants
        ]

    db.commit()
    db.refresh(meeting)
    return meeting


def delete_meeting(db: Session, meeting_id: int) -> bool:
    """
    Deletes a meeting (FR16). Returns True if a meeting was found and
    deleted, False if no meeting with this id existed.

    We don't need to manually delete transcript lines, summary, key
    topics, or action items here - the cascade="all, delete-orphan"
    setting on the Meeting model (models/meeting.py) handles that
    automatically when the session commits.
    """
    meeting = get_meeting(db, meeting_id)
    if meeting is None:
        return False

    db.delete(meeting)
    db.commit()
    return True


# ---------------------------------------------------------------
# Private helper functions - internal to this file only.
# ---------------------------------------------------------------


def _get_or_create_participant(db: Session, name: str) -> Participant:
    """
    Looks up a Participant by name; creates one if it doesn't exist
    yet. This "find-or-create" pattern is what prevents duplicate
    Participant rows for the same person across different meetings.
    """
    existing = db.query(Participant).filter(Participant.name == name).first()
    if existing:
        return existing

    new_participant = Participant(name=name)
    db.add(new_participant)
    db.flush()  # flush (not commit) assigns it an id without ending
                # the larger transaction that create_meeting() is
                # still building.
    return new_participant


def _parse_transcript_text(transcript_text: str) -> list[tuple[str, float, str]]:
    """
    Splits raw pasted/uploaded transcript text into a list of
    (speaker_name, start_time_seconds, text) tuples.

    Expected input format, one statement per line:
        "Rahul: Let's start the meeting"
        "Priya: Sounds good, I'll share my screen"

    We don't have real audio to extract timestamps from, so we
    generate them: each line is assumed to start 15 seconds after
    the previous one. This is a documented, simple mock - a real
    system would get these timestamps from actual speech-to-text
    output, which is explicitly out of scope for this project.
    """
    parsed_lines = []
    current_timestamp = 0.0

    for raw_line in transcript_text.strip().splitlines():
        raw_line = raw_line.strip()
        if not raw_line or ":" not in raw_line:
            continue  # skip blank lines or lines with no "Speaker:" prefix

        speaker, text = raw_line.split(":", 1)
        parsed_lines.append((speaker.strip(), current_timestamp, text.strip()))
        current_timestamp += 15.0

    return parsed_lines


def _generate_mock_summary_and_topics(
    parsed_lines: list[tuple[str, float, str]]
) -> tuple[str, list[tuple[str, float]]]:
    """
    Generates a simple mock summary and key topics from parsed
    transcript lines, without calling any real LLM. This satisfies
    the assignment's explicit allowance for "mocked, seeded" summaries.

    Approach (deliberately simple and explainable):
    - Summary: a generic sentence naming how many people spoke and
      how many lines were discussed.
    - Key topics: every 5th transcript line's text is used as a
      "topic" marker, truncated to a short title.
    """
    if not parsed_lines:
        return "No transcript was provided for this meeting.", []

    speakers = {speaker for speaker, _, _ in parsed_lines}
    overview_text = (
        f"This meeting had {len(speakers)} participant(s) and covered "
        f"{len(parsed_lines)} discussion points. "
        f"Key contributors included {', '.join(sorted(speakers))}."
    )

    topic_titles = []
    for index, (_, timestamp, text) in enumerate(parsed_lines):
        if index % 5 == 0:  # pick every 5th line as a "topic marker"
            short_title = text[:40] + ("..." if len(text) > 40 else "")
            topic_titles.append((short_title, timestamp))

    return overview_text, topic_titles
