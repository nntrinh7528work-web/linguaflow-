'use client';

import { useState } from 'react';
import { RefreshCw, Loader2, Sparkles } from 'lucide-react';

interface AIBookAssistantProps {
    aiSummary?: string;
    reflectionQuestions?: string[];
    onRegenerate?: () => Promise<void>;
    loading?: boolean;
}

export function AIBookAssistant({
    aiSummary,
    reflectionQuestions = [],
    onRegenerate,
    loading = false,
}: AIBookAssistantProps) {
    const [regenerating, setRegenerating] = useState(false);

    async function handleRegenerate() {
        if (!onRegenerate) return;
        setRegenerating(true);
        try {
            await onRegenerate();
        } finally {
            setRegenerating(false);
        }
    }

    const isLoading = loading || regenerating;

    if (!aiSummary && reflectionQuestions.length === 0 && !loading) {
        return null;
    }

    return (
        <div className="ai-assistant-section">
            {/* AI Summary */}
            <div className="ai-assistant-block">
                <div className="ai-assistant-block-header">
                    <Sparkles size={15} className="ai-icon" />
                    <h4 className="ai-block-title">🤖 AI Tóm tắt</h4>
                </div>
                {isLoading ? (
                    <div className="ai-loading">
                        <Loader2 size={16} className="spin" />
                        <span>AI đang phân tích ghi chép của bạn...</span>
                    </div>
                ) : aiSummary ? (
                    <p className="ai-summary-text">{aiSummary}</p>
                ) : (
                    <p className="ai-empty">Chưa có tóm tắt AI</p>
                )}
            </div>

            {/* Reflection Questions */}
            {reflectionQuestions.length > 0 && (
                <div className="ai-assistant-block">
                    <div className="ai-assistant-block-header">
                        <h4 className="ai-block-title">🤔 Câu hỏi suy ngẫm</h4>
                    </div>
                    <ol className="ai-questions-list">
                        {reflectionQuestions.map((q, i) => (
                            <li key={i} className="ai-question-item">
                                {q}
                            </li>
                        ))}
                    </ol>

                    {onRegenerate && (
                        <button
                            className="btn btn-secondary ai-regen-btn"
                            onClick={handleRegenerate}
                            disabled={isLoading}
                        >
                            {regenerating ? (
                                <Loader2 size={14} className="spin" />
                            ) : (
                                <RefreshCw size={14} />
                            )}
                            Tạo câu hỏi mới
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
