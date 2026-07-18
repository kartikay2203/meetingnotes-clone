"""
models/__init__.py

This file exists so that importing "app.models" automatically loads
every model class below. This matters because SQLAlchemy's
Base.metadata.create_all() (used to create our database tables) only
creates tables for models that Python has actually imported by the
time it runs. Without this file, we would have to remember to import
every single model file individually before creating tables - easy
to forget, and a very common source of "table not found" bugs.
"""

from app.models.meeting import Meeting
from app.models.participant import Participant, meeting_participants
from app.models.transcript_line import TranscriptLine
from app.models.summary import Summary
from app.models.key_topic import KeyTopic
from app.models.action_item import ActionItem
