// ============================================================
// LinguaFlow — TypeScript Type Definitions
// ============================================================

/** Supported learning languages */
export type Language = 'japanese' | 'english';

/** Study session completion status */
export type SessionStatus = 'completed' | 'partial' | 'missed';

/** Schedule status */
export type ScheduleStatus = 'pending' | 'completed' | 'partial' | 'missed';

/** Grammar difficulty level */
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

/** Quiz question types */
export type QuizQuestionType = 'meaning' | 'fill-blank' | 'particle' | 'correction';

/** Theme preference */
export type ThemeMode = 'light' | 'dark' | 'system';

// ============================================================
// Database Table Interfaces
// ============================================================

/** User profile (extends Supabase auth.users) */
export interface Profile {
    id: string;
    full_name: string | null;
    telegram_chat_id: string | null;
    telegram_bot_token: string | null;
    pomodoro_work_minutes: number;
    pomodoro_break_minutes: number;
    daily_reminder_time: string;
    default_language: Language;
    biometric_enabled: boolean;
    created_at: string;
}

/** Study session (each Pomodoro block) */
export interface StudySession {
    id: string;
    user_id: string;
    language: Language;
    topic: string | null;
    started_at: string;
    ended_at: string | null;
    pomodoro_count: number;
    status: SessionStatus;
    created_at: string;
}

/** Vocabulary note */
export interface VocabularyNote {
    id: string;
    user_id: string;
    session_id: string | null;
    language: Language;
    word: string;
    reading: string | null;
    meaning: string | null;
    example_sentence: string | null;
    ai_memory_hook: string | null;
    tags: string[];
    created_at: string;
}

/** Grammar note */
export interface GrammarNote {
    id: string;
    user_id: string;
    session_id: string | null;
    language: Language;
    pattern: string;
    explanation: string | null;
    examples: string[];
    difficulty: Difficulty;
    created_at: string;
}

/** Free-form note */
export interface FreeNote {
    id: string;
    user_id: string;
    session_id: string | null;
    title: string | null;
    content: string | null;
    youtube_url: string | null;
    language: Language | null;
    created_at: string;
}

/** Study schedule */
export interface Schedule {
    id: string;
    user_id: string;
    date: string;
    start_time: string | null;
    end_time: string | null;
    language: Language;
    topic: string | null;
    goal: string | null;
    status: ScheduleStatus;
    created_at: string;
}

/** Quiz session */
export interface QuizSession {
    id: string;
    user_id: string;
    score: number | null;
    total: number | null;
    questions_json: QuizQuestion[];
    language: string;
    created_at: string;
}

/** Individual quiz question */
export interface QuizQuestion {
    question: string;
    type: QuizQuestionType;
    choices: [string, string, string, string];
    correct: 'A' | 'B' | 'C' | 'D';
    explanation: string;
}

/** Video analysis result */
export interface VideoAnalysis {
    id: string;
    user_id: string;
    youtube_url: string | null;
    language: Language;
    title: string | null;
    result_json: VideoAnalysisResult;
    created_at: string;
}

/** Parsed video analysis result */
export interface VideoAnalysisResult {
    summary: string;
    vocabulary: VideoVocabItem[];
    grammar_patterns: VideoGrammarItem[];
    comprehension_questions: VideoQuestionItem[];
    natural_phrases: VideoPhraseItem[];
}

export interface VideoVocabItem {
    word: string;
    reading: string;
    meaning: string;
    example: string;
}

export interface VideoGrammarItem {
    pattern: string;
    explanation: string;
    example: string;
}

export interface VideoQuestionItem {
    question: string;
    answer: string;
}

export interface VideoPhraseItem {
    phrase: string;
    meaning: string;
    usage_tip: string;
}

/** Conversation history */
export interface ConversationHistory {
    id: string;
    user_id: string;
    scenario: string | null;
    language: Language;
    transcript: string | null;
    created_at: string;
}

/** Daily intentions/goals */
export interface DailyIntention {
    id: string;
    user_id: string;
    date: string;
    intentions: string[];
    completed: boolean;
    created_at: string;
}

// ============================================================
// AI Response Types
// ============================================================

/** Vocabulary enhancement response from GPT-4o */
export interface VocabularyEnhancement {
    meaning: string;
    example_sentence: string;
    memory_hook: string;
}

/** Chat message for conversation practice */
export interface ChatMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
}

/** Conversation scenario options */
export type ConversationScenario =
    | 'restaurant'
    | 'job_interview'
    | 'shopping'
    | 'making_friends'
    | 'travel'
    | 'school';

// ============================================================
// UI / Component Props Types
// ============================================================

/** Pomodoro timer state */
export type TimerState = 'idle' | 'running' | 'paused' | 'break';

/** Sidebar navigation items */
export interface NavItem {
    label: string;
    href: string;
    icon: string;
}

/** Form input for creating a new schedule */
export interface CreateScheduleInput {
    date: string;
    start_time: string;
    end_time: string;
    language: Language;
    topic: string;
    goal: string;
}

/** Form input for creating a vocabulary note */
export interface CreateVocabularyInput {
    language: Language;
    word: string;
    reading?: string;
    meaning?: string;
    example_sentence?: string;
    ai_memory_hook?: string;
    tags?: string[];
}

/** Form input for creating a grammar note */
export interface CreateGrammarInput {
    language: Language;
    pattern: string;
    explanation?: string;
    examples?: string[];
    difficulty: Difficulty;
}
