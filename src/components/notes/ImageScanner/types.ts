// web/src/components/notes/ImageScanner/types.ts

export type NoteCategory =
    | 'jp_vocabulary'
    | 'jp_kanji'
    | 'jp_grammar'
    | 'jp_conversation'
    | 'en_vocabulary'
    | 'en_grammar'
    | 'skip';

export type ScanLanguage = 'auto' | 'japanese' | 'english';
export type ImageType = 'textbook' | 'subtitle' | 'handwritten' | 'document' | 'other';

export type JLPTLevel = 'N1' | 'N2' | 'N3' | 'N4' | 'N5' | 'none';
export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2' | 'none';

export interface LevelClassification {
    level: JLPTLevel | CEFRLevel;
    confidence: number;     // 0.0–1.0
    reason: string;         // Vietnamese explanation
    confirmed: boolean;
}

export interface DaySummary {
    date: string;           // 'YYYY-MM-DD'
    display_date: string;   // 'Thứ Năm, 12/3/2026'
    pomodoro_minutes: number;
    total_items: number;
    jp_items: number;
    en_items: number;
    breakdown: {
        jp_vocabulary: number;
        jp_kanji: number;
        jp_grammar: number;
        jp_conversation: number;
        en_vocabulary: number;
        en_grammar: number;
    };
    items: DayItem[];       // populated when expanded
}

export interface DayItem {
    id: string;
    table: 'jp_vocabulary' | 'jp_kanji' | 'jp_grammar' | 'jp_conversation' | 'en_vocabulary' | 'en_grammar';
    language: 'jp' | 'en';
    category_label: string;  // 'Từ vựng', 'Hán tự', etc.
    display_text: string;    // the word/pattern/title
    meaning_vi: string;
    level: JLPTLevel | CEFRLevel;
    level_confirmed: boolean;
    study_date: string;
}

export interface LevelStats {
    level: JLPTLevel | CEFRLevel;
    label: string;           // 'N5 · Sơ cấp', 'B2 · Trung-Cao cấp', etc.
    total: number;
    target: number;
    progress_percent: number;
    breakdown: {
        vocabulary: number;
        kanji?: number;        // JP only
        grammar: number;
        conversation?: number; // JP only
    };
}

export interface ExSentenceJP {
    jp: string;
    romaji: string;
    vi: string;
}

export interface ExSentenceEN {
    en: string;
    vi: string;
}

export interface KanjiInfo {
    id?: string;
    kanji: string;
    onyomi: string[];
    kunyomi: string[];
    meaning_vi: string;
    stroke_count: number;
    jlpt_level: JLPTLevel;
    jlpt_confirmed?: boolean;
    study_date?: string;
    example_words: string[];
    example_sentences?: ExSentenceJP[];
    memory_hook?: string;
    tags?: string[];
    list_id?: string;
    assigned_category?: NoteCategory;
    created_at?: string;
    updated_at?: string;
}

export interface JPVocabExtracted {
    id?: string;
    word: string;
    reading_hiragana: string;
    reading_romaji: string;
    meaning_vi: string;
    word_type: string;
    jlpt_level: JLPTLevel;
    jlpt_confirmed?: boolean;
    study_date?: string;
    has_kanji: boolean;
    kanji_list: KanjiInfo[];
    example_sentences: ExSentenceJP[];      // always 2–3
    memory_hook: string;
    tags: string[];
    confidence: number;
    selected: boolean;
    assigned_category: NoteCategory;
    list_id?: string;
    created_at?: string;
    updated_at?: string;
}

export interface JPGrammarExtracted {
    id?: string;
    pattern: string;
    pattern_romaji: string;
    explanation_vi: string;
    usage_notes: string;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    jlpt_level: JLPTLevel;
    jlpt_confirmed?: boolean;
    study_date?: string;
    example_sentences: ExSentenceJP[];      // always 2–3
    tags: string[];
    confidence: number;
    selected: boolean;
    assigned_category: NoteCategory;
    list_id?: string;
    created_at?: string;
    updated_at?: string;
}

export interface DialogueLine {
    speaker: string;
    jp: string;
    romaji: string;
    vi: string;
}

export interface KeyVocab {
    word: string;
    meaning_vi: string;
}

export interface KeyGrammar {
    pattern: string;
    explanation_vi: string;
}

export interface JPConversationExtracted {
    id?: string;
    title: string;
    scenario_vi: string;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    jlpt_level: JLPTLevel;
    jlpt_confirmed?: boolean;
    study_date?: string;
    dialogue: DialogueLine[];
    key_vocabulary: KeyVocab[];
    key_grammar: KeyGrammar[];
    tags: string[];
    source: 'ai_practice' | 'manual' | 'image_scan';
    selected: boolean;
    assigned_category: NoteCategory;
    list_id?: string;
    created_at?: string;
    updated_at?: string;
}

export interface ENVocabExtracted {
    id?: string;
    word: string;
    pronunciation_ipa: string;
    pronunciation_vi: string;
    meaning_vi: string;
    word_type: string;
    register: string;
    cefr_level?: CEFRLevel;
    cefr_confirmed?: boolean;
    study_date?: string;
    example_sentences: ExSentenceEN[];      // always 2–3
    synonyms: string[];
    antonyms: string[];
    collocations: string[];
    memory_hook: string;
    tags: string[];
    confidence: number;
    selected: boolean;
    assigned_category: NoteCategory;
    list_id?: string;
    created_at?: string;
    updated_at?: string;
}

export interface ENGrammarExtracted {
    id?: string;
    pattern: string;
    explanation_vi: string;
    usage_notes: string;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    category: string;
    cefr_level?: CEFRLevel;
    cefr_confirmed?: boolean;
    study_date?: string;
    example_sentences: ExSentenceEN[];      // always 2–3
    common_mistakes: string;
    tags: string[];
    confidence: number;
    selected: boolean;
    assigned_category: NoteCategory;
    list_id?: string;
    created_at?: string;
    updated_at?: string;
}

export interface ScanResult {
    detected_language: 'japanese' | 'english' | 'mixed';
    image_type: 'textbook' | 'subtitle' | 'handwritten' | 'other';
    raw_text: string;
    jp_vocabulary: JPVocabExtracted[];
    jp_grammar: JPGrammarExtracted[];
    jp_conversation: JPConversationExtracted[];
    en_vocabulary: ENVocabExtracted[];
    en_grammar: ENGrammarExtracted[];
}

export interface NoteList {
    id: string;
    name: string;
    language: 'japanese' | 'english';
    color?: string;
    emoji?: string;
    created_at: string;
}
