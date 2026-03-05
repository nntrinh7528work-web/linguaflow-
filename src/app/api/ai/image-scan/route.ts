import { NextRequest, NextResponse } from 'next/server';
import { createOpenAIClient } from '@/lib/openai';

// ─── Prompts ───

const SYSTEM_PROMPT = (language: string) => `
You are an expert OCR and language learning assistant for a Vietnamese user studying ${language === 'auto' ? 'Japanese and English' : language}.

Carefully analyze this image (textbook, subtitle, handwritten, etc.). 
Extract vocabulary, grammar, and conversations into these EXACT 5 categories.

Return ONLY valid JSON:
{
  "detected_language": "japanese" | "english" | "mixed",
  "image_type": "textbook" | "subtitle" | "handwritten" | "other",
  "raw_text": "all visible text",
  "jp_vocabulary": [
    {
      "word": "漢字",
      "reading_hiragana": "かんじ",
      "reading_romaji": "kanji",
      "meaning_vi": "Hán tự",
      "word_type": "noun",
      "jlpt_level": "N5",
      "has_kanji": true,
      "kanji_list": [
        { "kanji": "漢", "onyomi": ["カン"], "kunyomi": [], "meaning_vi": "Hán", "stroke_count": 13, "jlpt_level": "N3", "example_words": ["漢字", "漢方"] }
      ],
      "example_sentences": [{ "jp": "漢字を練習する。", "romaji": "Kanji wo renshuu suru.", "vi": "Luyện tập Hán tự." }],
      "memory_hook": "...",
      "tags": ["common"],
      "confidence": 0.98
    }
  ],
  "jp_grammar": [
    {
      "pattern": "〜てから",
      "pattern_romaji": "te kara",
      "explanation_vi": "Sau khi làm gì đó...",
      "usage_notes": "Nhấn mạnh trình tự thời gian",
      "difficulty": "beginner",
      "jlpt_level": "N5",
      "example_sentences": [{ "jp": "食べてから寝る。", "romaji": "Tabete kara neru.", "vi": "Ăn xong rồi ngủ." }],
      "tags": ["sequence"],
      "confidence": 0.95
    }
  ],
  "jp_conversation": [
    {
      "title": "Chào hỏi",
      "scenario_vi": "Gặp nhau buổi sáng",
      "difficulty": "beginner",
      "jlpt_level": "N5",
      "dialogue": [
        { "speaker": "A", "jp": "おはよう。", "romaji": "Ohayou.", "vi": "Chào buổi sáng." }
      ],
      "key_vocabulary": [{ "word": "おはよう", "meaning_vi": "chào buổi sáng" }],
      "key_grammar": [],
      "tags": ["greeting"],
      "confidence": 0.9
    }
  ],
  "en_vocabulary": [
    {
      "word": "meticulous",
      "pronunciation_ipa": "/mɪˈtɪkjələs/",
      "pronunciation_vi": "mê-ti-kiu-lớt",
      "meaning_vi": "tỉ mỉ, kỹ càng",
      "word_type": "adjective",
      "register": "formal",
      "example_sentences": [{ "en": "He is meticulous about his work.", "vi": "Anh ấy rất tỉ mỉ với công việc." }],
      "synonyms": ["thorough"],
      "antonyms": ["careless"],
      "collocations": ["meticulous attention to detail"],
      "memory_hook": "...",
      "tags": ["academic"],
      "confidence": 0.98
    }
  ],
  "en_grammar": [
    {
      "pattern": "Not only... but also...",
      "explanation_vi": "Không những... mà còn...",
      "usage_notes": "Dùng để nhấn mạnh",
      "difficulty": "intermediate",
      "category": "Emphasis",
      "example_sentences": [{ "en": "Not only is he kind, but also smart.", "vi": "Không chỉ tốt bụng mà anh ta còn thông minh." }],
      "common_mistakes": "Quên đảo ngữ ở vế đầu",
      "tags": ["conjunction"],
      "confidence": 0.95
    }
  ]
}

Rules:
- meanings/explanations MUST be in Vietnamese.
- For Japanese vocab, always extract Kanji details if present.
- Provide 2-3 example sentences per item.
- For conversations, provide full dialogue with romaji and vietnamese translation.
`;

async function callGPT4oVision(imageBase64: string, mimeType: string, language: string) {
  const openai = createOpenAIClient();
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    max_tokens: 4000,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image_url',
            image_url: { url: `data:${mimeType};base64,${imageBase64}`, detail: 'high' }
          },
          { type: 'text', text: SYSTEM_PROMPT(language) }
        ]
      }
    ],
    response_format: { type: "json_object" }
  });
  return JSON.parse(response.choices[0]?.message?.content ?? '{}');
}

async function callGeminiVision(imageBase64: string, mimeType: string, language: string) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('Missing GEMINI_API_KEY');

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { inlineData: { data: imageBase64, mimeType } },
              { text: SYSTEM_PROMPT(language) + "\nReturn ONLY valid raw JSON." }
            ]
          }
        ],
        generationConfig: { responseMimeType: "application/json" }
      })
    }
  );

  if (!response.ok) throw new Error(`Gemini API error: ${await response.text()}`);
  const data = await response.json();
  const text = data.candidates[0].content.parts[0].text;
  return JSON.parse(text);
}

export async function POST(request: NextRequest) {
  try {
    const { image_base64, mime_type, language } = await request.json();

    if (!image_base64) return NextResponse.json({ error: 'Chưa có ảnh.' }, { status: 400 });

    let result;
    let modelUsed: string;

    try {
      result = await callGPT4oVision(image_base64, mime_type || 'image/jpeg', language || 'auto');
      modelUsed = 'gpt4o-vision';
    } catch (err) {
      console.warn('GPT-4o failed, trying Gemini:', err);
      result = await callGeminiVision(image_base64, mime_type || 'image/jpeg', language || 'auto');
      modelUsed = 'gemini-vision';
    }

    // Ensure all categories exist in response
    const finalResult = {
      detected_language: result.detected_language || 'japanese',
      image_type: result.image_type || 'textbook',
      raw_text: result.raw_text || '',
      jp_vocabulary: result.jp_vocabulary || [],
      jp_grammar: result.jp_grammar || [],
      jp_conversation: result.jp_conversation || [],
      en_vocabulary: result.en_vocabulary || [],
      en_grammar: result.en_grammar || []
    };

    return NextResponse.json({ result: finalResult, modelUsed });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
