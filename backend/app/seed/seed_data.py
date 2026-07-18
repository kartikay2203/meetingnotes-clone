"""
seed/seed_data.py

Populates the database with several realistic sample meetings,
complete with transcripts, mock summaries, key topics, and action
items - so the app is immediately usable after setup instead of
showing an empty dashboard (FR21).

Run this directly with:
    python -m app.seed.seed_data

Notice this script does NOT duplicate any creation logic - it simply
calls meeting_service.create_meeting() and action_item_service.
create_action_item(), the exact same functions our API routers call.
This is the payoff of putting business logic in the services layer
(Phase 7): the seed script reuses it instead of re-implementing
"how to create a meeting" a second time.
"""

from datetime import datetime

from app.database import SessionLocal, Base, engine
from app import models  # noqa: F401  (ensures all tables are registered)
from app.schemas.meeting import MeetingCreate
from app.schemas.action_item import ActionItemCreate
from app.services import meeting_service, action_item_service
from app.models.meeting import Meeting


# Each dictionary here describes one sample meeting. Keeping this as
# plain data (not code) makes it easy to add a new sample meeting
# later - just add another dictionary to this list.
SAMPLE_MEETINGS = [
    {
        "title": "Sprint Planning",
        "meeting_date": datetime(2026, 7, 10, 10, 0),
        "participants": ["Rahul", "Priya"],
        "transcript_text": (
            "Rahul: Let's start the sprint planning meeting.\n"
            "Priya: Sounds good, I'll share the backlog on screen.\n"
            "Rahul: We have twelve stories to review this week.\n"
            "Priya: I think the checkout redesign should be top priority.\n"
            "Rahul: Agreed, let's size that one first.\n"
            "Priya: I'll estimate it at five story points.\n"
            "Rahul: Sounds fair, moving to the next item.\n"
            "Priya: The notification bug fix is a quick one, one point.\n"
            "Rahul: Let's assign that to Aman when he joins.\n"
            "Priya: Sure, I'll update the board after this call.\n"
        ),
    },
    {
        "title": "Client Onboarding Call",
        "meeting_date": datetime(2026, 7, 8, 15, 0),
        "participants": ["Priya", "Aman"],
        "transcript_text": (
            "Priya: Welcome, thanks for joining the onboarding call.\n"
            "Aman: Happy to be here, excited to get started.\n"
            "Priya: Let's walk through the setup steps first.\n"
            "Aman: Sounds good, I have the account details ready.\n"
            "Priya: Great, first we'll configure your workspace.\n"
            "Aman: How long does the initial sync usually take?\n"
            "Priya: Usually under ten minutes for most accounts.\n"
            "Aman: Perfect, that works well for our timeline.\n"
        ),
    },
    {
        "title": "Q3 Roadmap Review",
        "meeting_date": datetime(2026, 7, 5, 11, 30),
        "participants": ["Rahul", "Priya", "Aman"],
        "transcript_text": (
            "Rahul: Let's review the Q3 roadmap priorities today.\n"
            "Priya: I think mobile support should be a major focus.\n"
            "Aman: Agreed, we've had a lot of requests for that.\n"
            "Rahul: Let's also revisit the analytics dashboard plan.\n"
            "Priya: That one can wait until Q4 in my opinion.\n"
            "Aman: I'll draft a timeline for the mobile work this week.\n"
            "Rahul: Sounds good, let's regroup next Monday.\n"
        ),
    },
]

# A couple of action items to attach to the FIRST sample meeting, to
# demonstrate the action items feature with pre-populated data.
SAMPLE_ACTION_ITEMS = [
    {"text": "Send follow-up email with sprint board link", "assignee": "Priya"},
    {"text": "Assign notification bug fix to Aman", "assignee": "Rahul"},
]


def seed_database():
    """
    Clears existing data and inserts fresh sample meetings. Safe to
    run multiple times during development - each run starts from a
    clean slate instead of piling up duplicate meetings.
    """
    # Make sure every table exists before we try to seed it.
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    try:
        # Clear existing meetings first. Thanks to cascade="all,
        # delete-orphan" on the Meeting model, deleting each meeting
        # also removes its transcript lines, summary, key topics, and
        # action items - we don't need to clear those tables separately.
        existing_meetings = db.query(Meeting).all()
        for meeting in existing_meetings:
            db.delete(meeting)
        db.commit()

        created_meetings = []

        for sample in SAMPLE_MEETINGS:
            meeting_data = MeetingCreate(
                title=sample["title"],
                meeting_date=sample["meeting_date"],
                participants=sample["participants"],
                transcript_text=sample["transcript_text"],
            )
            new_meeting = meeting_service.create_meeting(db, meeting_data)

            # Attach the placeholder audio file (FR7). This is set
            # here rather than as part of MeetingCreate/create_meeting
            # because real audio upload/recording is out of scope
            # (Phase 1) - every seeded meeting simply points at the
            # same sample file, served by the Next.js frontend from
            # its public/ folder.
            new_meeting.audio_url = "/sample-audio.wav"
            db.commit()

            created_meetings.append(new_meeting)
            print(f"Created meeting: {new_meeting.title}")

        # Attach the sample action items to the first created meeting.
        first_meeting = created_meetings[0]
        for item in SAMPLE_ACTION_ITEMS:
            action_item_service.create_action_item(
                db,
                first_meeting.id,
                ActionItemCreate(text=item["text"], assignee=item["assignee"]),
            )
        print(f"Added {len(SAMPLE_ACTION_ITEMS)} action items to '{first_meeting.title}'")

        print("Database seeded successfully.")

    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
