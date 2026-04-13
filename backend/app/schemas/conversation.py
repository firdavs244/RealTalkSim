"""Conversation request and response schemas."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.core.constants import ALL_ENVIRONMENTS, MAX_RESPONSE_LENGTH, MIN_RESPONSE_LENGTH, MVP_LEVELS


class StartConversationRequest(BaseModel):
    """Request to start a new conversation."""

    environment: str
    difficulty: str = Field(default="A2")

    @field_validator("environment")
    @classmethod
    def validate_environment(cls, value: str) -> str:
        """Ensure environment is valid.

        Args:
            value: The provided environment.

        Returns:
            The validated environment string.
        """
        if value not in ALL_ENVIRONMENTS:
            raise ValueError(f"environment must be one of {ALL_ENVIRONMENTS}")
        return value

    @field_validator("difficulty")
    @classmethod
    def validate_difficulty(cls, value: str) -> str:
        """Ensure difficulty is valid MVP level.

        Args:
            value: The provided difficulty.

        Returns:
            The validated difficulty string.
        """
        if value not in MVP_LEVELS:
            raise ValueError(f"difficulty must be one of {MVP_LEVELS}")
        return value


class StartConversationResponse(BaseModel):
    """Response after starting a new conversation."""

    session_id: str
    npc_name: str
    npc_role: str
    situation_title: str
    situation_description: str
    npc_opening_line: str
    required_words: list[str]
    hint_level_1: str
    hint_level_2: str
    hint_level_3: str
    hint_uzbek: str
    max_turns: int
    current_turn: int


class RespondRequest(BaseModel):
    """Request to respond to NPC in conversation."""

    user_response: str = Field(
        min_length=MIN_RESPONSE_LENGTH,
        max_length=MAX_RESPONSE_LENGTH,
    )
    mode: str = Field(default="write")
    hint_level_used: int = Field(default=0, ge=0, le=3)
    translation_used: bool = Field(default=False)
    response_time_seconds: int | None = Field(default=None, ge=0)

    @field_validator("mode")
    @classmethod
    def validate_mode(cls, value: str) -> str:
        """Ensure mode is write or speak.

        Args:
            value: The conversation mode.

        Returns:
            The validated mode string.
        """
        if value not in ("write", "speak"):
            raise ValueError("mode must be 'write' or 'speak'")
        return value


class ErrorDetail(BaseModel):
    """Individual error with Uzbek explanation."""

    wrong: str = ""
    correct: str = ""
    explanation_uz: str = ""
    rule_en: str = ""


class FeedbackDetail(BaseModel):
    """Detailed AI feedback for a turn."""

    vocabulary_score: int = 0
    grammar_score: int = 0
    tone_score: int = 0
    completeness_score: int = 0
    grammar_feedback: str = ""
    tone_feedback: str = ""
    suggestion: str = ""
    improved_version: str = ""
    cultural_tip: str = ""
    errors: list[ErrorDetail] = []
    corrected_full: str = ""


class WordProgress(BaseModel):
    """Progress on a required word."""

    word: str
    used: bool
    mastery_change: int = 0


class TurnResultResponse(BaseModel):
    """Response after processing a user's turn."""

    turn_number: int
    score: int
    feedback: FeedbackDetail
    npc_next_message: str | None = None
    npc_mood: str
    combo_count: int
    words_progress: list[WordProgress]
    xp_earned: int
    is_final_turn: bool


class TurnSummary(BaseModel):
    """Summary of a single turn for session review."""

    turn_number: int
    npc_message: str
    user_response: str | None
    score: int | None
    feedback: FeedbackDetail | None = None


class SessionSummaryResponse(BaseModel):
    """Complete session summary after conversation ends."""

    session_id: str
    scenario_title: str
    total_score: int
    xp_earned: int
    level_up: bool
    new_level: int | None = None
    outcome: str
    outcome_description: str
    turns: list[TurnSummary]
    words_learned: list[str]
    words_to_review: list[str]
    mistake_patterns: list[str]
    cultural_tips: list[str]


class ConversationHistoryItem(BaseModel):
    """Brief info about a past conversation."""

    session_id: str
    scenario_title: str
    environment: str
    difficulty: str
    final_score: int | None
    xp_earned: int | None
    status: str
    completed_at: datetime | None

    model_config = ConfigDict(from_attributes=True)


class ConversationHistoryResponse(BaseModel):
    """Paginated list of past conversations."""

    conversations: list[ConversationHistoryItem]
    total: int
