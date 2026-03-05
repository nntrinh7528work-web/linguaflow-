import { useState, useCallback } from 'react';

export function useAI() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const callAI = async <T,>(endpoint: string, data: any): Promise<T | null> => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Đã có lỗi xảy ra khi gọi AI');
            }
            return result;
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : String(err);
            setError(msg);
            return null;
        } finally {
            setIsLoading(false);
        }
    };

    /**
     * Enhance vocabulary with meaning, examples, etc.
     */
    const enhanceVocabulary = useCallback(async (word: string, language: string) => {
        return callAI<any>('/api/ai/enhance', { word, language });
    }, []);

    /**
     * Generate daily review summary.
     */
    const generateSummary = useCallback(async (notes: any[], sessions: any[], intentions: any[], language: string) => {
        const result = await callAI<{ summary: string }>('/api/ai/review', { notes, sessions, intentions, language });
        return result?.summary || null;
    }, []);

    /**
     * Generate quiz from provided notes.
     */
    const generateQuiz = useCallback(async (notes: any[], language: string) => {
        const result = await callAI<{ questions: any[] }>('/api/ai/quiz', { notes, language });
        return result?.questions || null;
    }, []);

    /**
     * Send message to conversation bot.
     */
    const conversationPractice = useCallback(async (messages: any[], language: string, scenario: string) => {
        const result = await callAI<{ reply: string }>('/api/ai/conversation', { messages, language, scenario });
        return result?.reply || null;
    }, []);

    /**
     * Analyze Youtube video using transcript and Gemini.
     */
    const analyzeVideo = useCallback(async (url: string, language: string) => {
        const result = await callAI<any>('/api/ai/video', { url, language });
        return result || null;
    }, []);

    return {
        isLoading,
        error,
        enhanceVocabulary,
        generateSummary,
        generateQuiz,
        conversationPractice,
        analyzeVideo,
    };
}
