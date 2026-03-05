import OpenAI from 'openai';

/**
 * Creates an OpenAI client instance.
 * Note: API key should be provided via environment variable or user settings.
 * For client-side usage, calls should go through API routes or Edge Functions.
 */
export function createOpenAIClient(apiKey?: string): OpenAI {
    return new OpenAI({
        apiKey: apiKey || process.env.OPENAI_API_KEY,
        dangerouslyAllowBrowser: false, // Never allow direct browser calls
    });
}

/**
 * Generic AI call wrapper with Vietnamese error messages.
 * All AI API calls should use this pattern for consistent error handling.
 */
export async function callAIWithErrorHandling<T>(
    aiCall: () => Promise<T>,
    errorMessages: {
        rateLimit?: string;
        invalidKey?: string;
        generic?: string;
    } = {}
): Promise<T> {
    try {
        return await aiCall();
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);

        if (message.includes('rate_limit')) {
            throw new Error(
                errorMessages.rateLimit || 'Đang quá tải, vui lòng thử lại sau 1 phút'
            );
        }
        if (message.includes('invalid_api_key')) {
            throw new Error(
                errorMessages.invalidKey ||
                'API key không hợp lệ, vui lòng kiểm tra cài đặt'
            );
        }
        throw new Error(
            errorMessages.generic || 'Có lỗi xảy ra, vui lòng thử lại'
        );
    }
}
