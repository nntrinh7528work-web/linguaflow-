import { NextRequest, NextResponse } from 'next/server';
import { createOpenAIClient } from '@/lib/openai';

const PROMPTS = {
    jp_vocabulary: (word: string) => `
    You are a Japanese language expert. Fill in all details for a Vietnamese learner.
    Return ONLY valid JSON, no markdown.

    Fill all fields for this Japanese word:
    Word: ${word}

    Return:
    {
      "reading_hiragana": "",
      "reading_romaji": "",
      "meaning_vi": "nghĩa rõ ràng bằng tiếng Việt",
      "word_type": "verb|noun|i-adj|na-adj|adverb|expression",
      "jlpt_level": "N5|N4|N3|N2|N1|none",
      "has_kanji": true/false,
      "kanji_list": [
        {
          "kanji": "",
          "onyomi": [],
          "kunyomi": [],
          "meaning_vi": "",
          "stroke_count": 0,
          "jlpt_level": "",
          "example_words": []
        }
      ],
      "example_sentences": [
        { "jp": "", "romaji": "", "vi": "" },
        { "jp": "", "romaji": "", "vi": "" },
        { "jp": "", "romaji": "", "vi": "" }
      ],
      "memory_hook": "mẹo nhớ sáng tạo bằng tiếng Việt",
      "tags": []
    }
    Rules: Always 3 example sentences. All meaning/hook in Vietnamese. Hepburn romaji.
  `,
    jp_kanji: (kanji: string) => `
    You are a Japanese kanji expert for Vietnamese learners. Return ONLY valid JSON.
    Fill all details for this kanji: ${kanji}

    Return:
    {
      "meaning_vi": "nghĩa tiếng Việt",
      "onyomi": [],
      "kunyomi": [],
      "stroke_count": 0,
      "jlpt_level": "N5|N4|N3|N2|N1|none",
      "example_words": [],
      "example_sentences": [
        { "jp": "", "romaji": "", "vi": "" },
        { "jp": "", "romaji": "", "vi": "" },
        { "jp": "", "romaji": "", "vi": "" }
      ],
      "memory_hook": "mẹo nhớ hình ảnh bằng tiếng Việt"
    }
  `,
    jp_grammar: (pattern: string) => `
    You are a Japanese grammar expert for Vietnamese learners. Return ONLY valid JSON.
    Fill all details for this grammar pattern: ${pattern}

    Return:
    {
      "pattern_romaji": "",
      "explanation_vi": "giải thích chi tiết bằng tiếng Việt, bao gồm cấu trúc",
      "usage_notes": "ghi chú thêm về sắc thái, điểm khác biệt",
      "difficulty": "beginner|intermediate|advanced",
      "jlpt_level": "N5|N4|N3|N2|N1|none",
      "example_sentences": [
        { "jp": "", "romaji": "", "vi": "" },
        { "jp": "", "romaji": "", "vi": "" },
        { "jp": "", "romaji": "", "vi": "" }
      ],
      "tags": []
    }
  `,
    jp_conversation: (data: any) => `
    You are a Japanese conversation teacher for Vietnamese learners. Return ONLY valid JSON.
    Create a natural Japanese conversation for this scenario:
    Title: ${data.title}
    Context: ${data.context}
    Difficulty: ${data.difficulty}
    JLPT: ${data.jlpt_level}

    Return:
    {
      "dialogue": [
        { "speaker": "A", "jp": "", "romaji": "", "vi": "" },
        { "speaker": "B", "jp": "", "romaji": "", "vi": "" },
        { "speaker": "A", "jp": "", "romaji": "", "vi": "" },
        { "speaker": "B", "jp": "", "romaji": "", "vi": "" }
      ],
      "key_vocabulary": [
        { "word": "", "meaning_vi": "" }
      ]
    }
    Rules: 4–6 dialogue turns. Natural Japanese matching the difficulty level. All vi in Vietnamese.
  `,
    en_vocabulary: (word: string) => `
    You are an English language expert for Vietnamese learners. Return ONLY valid JSON.
    Fill all details for this English word: ${word}

    Return:
    {
      "pronunciation_ipa": "",
      "pronunciation_vi": "phiên âm bằng vần tiếng Việt",
      "meaning_vi": "nghĩa rõ ràng bằng tiếng Việt",
      "word_type": "verb|noun|adjective|adverb|phrasal verb|idiom|expression",
      "register": "formal|informal|slang|academic|business|neutral",
      "example_sentences": [
        { "en": "", "vi": "" },
        { "en": "", "vi": "" },
        { "en": "", "vi": "" }
      ],
      "synonyms": [],
      "antonyms": [],
      "collocations": [],
      "memory_hook": "mẹo nhớ sáng tạo bằng tiếng Việt",
      "tags": []
    }
    Rules: Always 3 examples. IPA required. All meaning/hook in Vietnamese.
  `,
    en_grammar: (pattern: string) => `
    You are an English grammar expert for Vietnamese learners. Return ONLY valid JSON.
    Fill all details for this grammar pattern: ${pattern}

    Return:
    {
      "explanation_vi": "giải thích chi tiết bằng tiếng Việt, bao gồm cấu trúc",
      "usage_notes": "giải thích cách dùng, sắc thái",
      "difficulty": "beginner|intermediate|advanced",
      "category": "tense|conditional|modal|passive|reported_speech|emphasis|other",
      "example_sentences": [
        { "en": "", "vi": "" },
        { "en": "", "vi": "" },
        { "en": "", "vi": "" }
      ],
      "common_mistakes": "lỗi người Việt hay mắc, kèm ví dụ sai và đúng",
      "tags": []
    }
    Rules: Always 3 examples. common_mistakes must include a wrong example and correct example.
  `,
};

export async function POST(request: NextRequest) {
    try {
        const { type, word, pattern, title, context, difficulty, jlpt_level } = await request.json();

        const openai = createOpenAIClient();
        let prompt = '';

        if (type === 'jp_vocabulary') prompt = PROMPTS.jp_vocabulary(word);
        else if (type === 'jp_kanji') prompt = PROMPTS.jp_kanji(word);
        else if (type === 'jp_grammar') prompt = PROMPTS.jp_grammar(pattern);
        else if (type === 'jp_conversation') prompt = PROMPTS.jp_conversation({ title, context, difficulty, jlpt_level });
        else if (type === 'en_vocabulary') prompt = PROMPTS.en_vocabulary(word);
        else if (type === 'en_grammar') prompt = PROMPTS.en_grammar(pattern);

        const response = await openai.chat.completions.create({
            model: 'gpt-4o',
            messages: [{ role: 'user', content: prompt }],
            response_format: { type: "json_object" }
        });

        const result = JSON.parse(response.choices[0]?.message?.content ?? '{}');
        return NextResponse.json({ result });
    } catch (error: any) {
        console.error('AI Auto-fill Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
