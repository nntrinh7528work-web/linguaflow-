/**
 * Gemini API configuration.
 * Gemini is used server-side only (via Edge Functions) for video analysis.
 * This module provides helper types and prompt builders.
 */

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta';

/**
 * Call Gemini 1.5 Pro API directly via fetch (Deno & Node compatible).
 * Used in Supabase Edge Functions.
 */
export async function callGemini(
    prompt: string,
    apiKey: string
): Promise<string> {
    const response = await fetch(
        `${GEMINI_API_BASE}/models/gemini-1.5-pro:generateContent?key=${apiKey}`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
            }),
        }
    );

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Gemini API error: ${error}`);
    }

    const result = await response.json();
    return result.candidates[0].content.parts[0].text;
}

/**
 * Build video analysis prompt for Gemini.
 */
export function buildVideoAnalysisPrompt(
    transcript: string,
    language: string
): string {
    return `You are a language learning assistant for a Vietnamese user studying ${language}.
Analyze this transcript and return ONLY valid JSON (no markdown, no code blocks):

${transcript}

Return:
{
  "summary": "Tóm tắt nội dung video bằng tiếng Việt (3-5 câu)",
  "vocabulary": [{"word": "", "reading": "", "meaning": "", "example": ""}],
  "grammar_patterns": [{"pattern": "", "explanation": "", "example": ""}],
  "comprehension_questions": [{"question": "", "answer": ""}],
  "natural_phrases": [{"phrase": "", "meaning": "", "usage_tip": ""}]
}`;
}
