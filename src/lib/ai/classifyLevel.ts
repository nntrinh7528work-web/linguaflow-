import { createOpenAIClient, callAIWithErrorHandling } from '../openai';
import { JLPTLevel, CEFRLevel } from '../../components/notes/ImageScanner/types';

/**
 * Classifies a Japanese item into a JLPT level using AI.
 */
export async function classifyJLPT(content: string, type: string, context?: any) {
    const openai = createOpenAIClient();

    const prompt = `Classify the JLPT level for this Japanese item:
Type: ${type}
Content: ${content}
Context: ${JSON.stringify(context || {})}

Return:
{
  "jlpt_level": "N5" | "N4" | "N3" | "N2" | "N1" | "none",
  "confidence": 0.0–1.0,
  "reason": "lý do ngắn gọn bằng tiếng Việt (1 câu)"
}

Rules:
- N5 = most basic, N1 = most advanced
- "none" = cannot determine (e.g. proper nouns, slang)
- confidence < 0.7 = borderline between two levels`;

    return callAIWithErrorHandling(async () => {
        const response = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
                { role: "system", content: "You are a Japanese language expert. Classify the JLPT level of the given item. Return ONLY valid JSON, no markdown." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }
        });

        const result = JSON.parse(response.choices[0].message.content || '{}');
        return {
            level: (result.jlpt_level || 'none') as JLPTLevel,
            confidence: result.confidence || 0,
            reason: result.reason || 'Không rõ lý do'
        };
    });
}

/**
 * Classifies an English item into a CEFR level using AI.
 */
export async function classifyCEFR(content: string, type: string, context?: any) {
    const openai = createOpenAIClient();

    const prompt = `Classify the CEFR level for this English item:
Type: ${type}
Content: ${content}
Context: ${JSON.stringify(context || {})}

Return:
{
  "cefr_level": "A1" | "A2" | "B1" | "B2" | "C1" | "C2" | "none",
  "confidence": 0.0–1.0,
  "reason": "lý do ngắn gọn bằng tiếng Việt (1 câu)"
}`;

    return callAIWithErrorHandling(async () => {
        const response = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
                { role: "system", content: "You are an English language expert. Classify the CEFR level of the given item. Return ONLY valid JSON, no markdown." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" }
        });

        const result = JSON.parse(response.choices[0].message.content || '{}');
        return {
            level: (result.cefr_level || 'none') as CEFRLevel,
            confidence: result.confidence || 0,
            reason: result.reason || 'Không rõ lý do'
        };
    });
}
