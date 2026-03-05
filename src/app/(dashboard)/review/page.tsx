'use client';

import { useState, useRef, useEffect } from 'react';
import { RefreshCw, Brain, MessageCircle, ChevronRight, Send, Loader2 } from 'lucide-react';

type ReviewTab = 'summary' | 'quiz' | 'conversation';
type Language = 'japanese' | 'english';

interface QuizQuestion {
    question: string;
    options: string[];
    correct: number;
    explanation: string;
}

interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
}

export default function ReviewPage() {
    const [activeTab, setActiveTab] = useState<ReviewTab>('summary');

    // Summary state
    const [summary, setSummary] = useState('');
    const [summaryLoading, setSummaryLoading] = useState(false);
    const [summaryLang, setSummaryLang] = useState<Language>('japanese');

    // Quiz state
    const [questions, setQuestions] = useState<QuizQuestion[]>([]);
    const [quizLoading, setQuizLoading] = useState(false);
    const [answers, setAnswers] = useState<Record<number, number>>({});
    const [showResults, setShowResults] = useState(false);

    // Conversation state
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
    const [chatInput, setChatInput] = useState('');
    const [chatLoading, setChatLoading] = useState(false);
    const [chatLang, setChatLang] = useState<Language>('japanese');
    const [chatScenario, setChatScenario] = useState('restaurant');
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatMessages]);

    const tabs = [
        { key: 'summary' as ReviewTab, label: '📄 Tóm tắt', icon: RefreshCw },
        { key: 'quiz' as ReviewTab, label: '🧩 Trắc nghiệm', icon: Brain },
        { key: 'conversation' as ReviewTab, label: '💬 Hội thoại', icon: MessageCircle },
    ];

    // ─── Generate summary ───
    const generateSummary = async () => {
        setSummaryLoading(true);
        try {
            const notes = JSON.parse(localStorage.getItem('linguaflow-vocab') || '[]');
            const sessions: unknown[] = []; // TODO: from Supabase
            const intentions = JSON.parse(localStorage.getItem('linguaflow-intentions') || '[]');

            const res = await fetch('/api/ai/review', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ notes, sessions, intentions, language: summaryLang }),
            });
            const data = await res.json();
            if (data.error) throw new Error(data.error);
            setSummary(data.summary);
        } catch (err: unknown) {
            setSummary(`❌ ${err instanceof Error ? err.message : 'Có lỗi xảy ra'}`);
        } finally {
            setSummaryLoading(false);
        }
    };

    // ─── Generate quiz ───
    const generateQuiz = async () => {
        setQuizLoading(true);
        setAnswers({});
        setShowResults(false);
        try {
            const vocab = JSON.parse(localStorage.getItem('linguaflow-vocab') || '[]');
            const grammar = JSON.parse(localStorage.getItem('linguaflow-grammar') || '[]');
            const notes = [...vocab, ...grammar].slice(0, 20);

            if (notes.length === 0) {
                setQuestions([]);
                setQuizLoading(false);
                return;
            }

            const res = await fetch('/api/ai/quiz', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ notes, language: 'japanese' }),
            });
            const data = await res.json();
            if (data.error) throw new Error(data.error);
            setQuestions(data.questions || []);
        } catch (err: unknown) {
            alert(err instanceof Error ? err.message : 'Có lỗi xảy ra');
        } finally {
            setQuizLoading(false);
        }
    };

    // ─── Send chat message ───
    const sendMessage = async () => {
        if (!chatInput.trim() || chatLoading) return;

        const userMsg: ChatMessage = { role: 'user', content: chatInput.trim() };
        const newMessages = [...chatMessages, userMsg];
        setChatMessages(newMessages);
        setChatInput('');
        setChatLoading(true);

        try {
            const res = await fetch('/api/ai/conversation', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: newMessages,
                    language: chatLang,
                    scenario: chatScenario,
                }),
            });
            const data = await res.json();
            if (data.error) throw new Error(data.error);
            setChatMessages([...newMessages, { role: 'assistant', content: data.reply }]);
        } catch (err: unknown) {
            setChatMessages([
                ...newMessages,
                { role: 'assistant', content: `❌ ${err instanceof Error ? err.message : 'Có lỗi xảy ra'}` },
            ]);
        } finally {
            setChatLoading(false);
        }
    };

    const startConversation = () => {
        setChatMessages([]);
        setChatLoading(true);
        fetch('/api/ai/conversation', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                messages: [{ role: 'user', content: 'Xin chào! Hãy bắt đầu hội thoại.' }],
                language: chatLang,
                scenario: chatScenario,
            }),
        })
            .then(res => res.json())
            .then(data => {
                if (data.error) throw new Error(data.error);
                setChatMessages([
                    { role: 'user', content: 'Xin chào! 👋' },
                    { role: 'assistant', content: data.reply },
                ]);
            })
            .catch(() => {
                setChatMessages([{ role: 'assistant', content: '❌ Không thể kết nối. Vui lòng thử lại.' }]);
            })
            .finally(() => setChatLoading(false));
    };

    const quizScore = Object.entries(answers).filter(
        ([i, ans]) => questions[Number(i)]?.correct === ans
    ).length;

    return (
        <div className="review-page">
            {/* Tabs */}
            <div className="notes-tabs">
                {tabs.map(tab => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={`notes-tab ${activeTab === tab.key ? 'notes-tab-active' : ''}`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* ─── Summary Tab ─── */}
            {activeTab === 'summary' && (
                <div className="review-content animate-fade-in">
                    <div className="review-summary-controls">
                        <select
                            className="input"
                            value={summaryLang}
                            onChange={e => setSummaryLang(e.target.value as Language)}
                            style={{ maxWidth: 180 }}
                        >
                            <option value="japanese">🇯🇵 Tiếng Nhật</option>
                            <option value="english">🇬🇧 Tiếng Anh</option>
                        </select>
                        <button
                            onClick={generateSummary}
                            className="btn btn-primary"
                            disabled={summaryLoading}
                        >
                            {summaryLoading ? (
                                <><Loader2 size={16} className="spin" /> Đang tạo...</>
                            ) : (
                                <><RefreshCw size={16} /> Tạo tóm tắt</>
                            )}
                        </button>
                    </div>

                    {summary ? (
                        <div className="card review-summary-result">
                            <div className="review-summary-text">{summary}</div>
                        </div>
                    ) : (
                        <div className="card review-card">
                            <div className="review-empty">
                                <RefreshCw size={40} style={{ color: 'var(--text-tertiary)' }} />
                                <h4>Chưa có dữ liệu ôn tập</h4>
                                <p>Nhấn &ldquo;Tạo tóm tắt&rdquo; để AI phân tích dữ liệu học tập của bạn.</p>
                            </div>

                            <div className="review-features" style={{ borderTop: '1px solid var(--border-primary)', padding: '16px 20px' }}>
                                <h4 className="review-features-title">Tóm tắt sẽ bao gồm:</h4>
                                <ul className="review-feature-list">
                                    <li><ChevronRight size={14} /> 🎯 Kiểm tra mục tiêu hôm qua</li>
                                    <li><ChevronRight size={14} /> 📚 Từ vựng đã học</li>
                                    <li><ChevronRight size={14} /> 🏗️ Ngữ pháp đã luyện</li>
                                    <li><ChevronRight size={14} /> 💡 Gợi ý ôn tập hôm nay</li>
                                </ul>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* ─── Quiz Tab ─── */}
            {activeTab === 'quiz' && (
                <div className="review-content animate-fade-in">
                    <div className="review-summary-controls">
                        <button
                            onClick={generateQuiz}
                            className="btn btn-primary"
                            disabled={quizLoading}
                        >
                            {quizLoading ? (
                                <><Loader2 size={16} className="spin" /> Đang tạo...</>
                            ) : (
                                <><Brain size={16} /> Tạo trắc nghiệm</>
                            )}
                        </button>
                    </div>

                    {questions.length > 0 ? (
                        <div className="quiz-list">
                            {questions.map((q, qi) => (
                                <div key={qi} className="card quiz-question">
                                    <h4 className="quiz-question-text">
                                        <span className="quiz-question-num">Câu {qi + 1}.</span> {q.question}
                                    </h4>
                                    <div className="quiz-options">
                                        {q.options.map((opt, oi) => {
                                            const selected = answers[qi] === oi;
                                            const isCorrect = q.correct === oi;
                                            let cls = 'quiz-option';
                                            if (showResults && isCorrect) cls += ' quiz-option-correct';
                                            else if (showResults && selected && !isCorrect) cls += ' quiz-option-wrong';
                                            else if (selected) cls += ' quiz-option-selected';

                                            return (
                                                <button
                                                    key={oi}
                                                    className={cls}
                                                    onClick={() => {
                                                        if (!showResults) setAnswers({ ...answers, [qi]: oi });
                                                    }}
                                                    disabled={showResults}
                                                >
                                                    <span className="quiz-option-letter">{String.fromCharCode(65 + oi)}</span>
                                                    {opt}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    {showResults && q.explanation && (
                                        <p className="quiz-explanation">💡 {q.explanation}</p>
                                    )}
                                </div>
                            ))}

                            {!showResults ? (
                                <button
                                    onClick={() => setShowResults(true)}
                                    className="btn btn-primary"
                                    disabled={Object.keys(answers).length < questions.length}
                                    style={{ alignSelf: 'center' }}
                                >
                                    ✅ Nộp bài ({Object.keys(answers).length}/{questions.length})
                                </button>
                            ) : (
                                <div className="card quiz-score">
                                    <h3>🎉 Kết quả: {quizScore}/{questions.length}</h3>
                                    <p>{quizScore === questions.length ? '🏆 Xuất sắc! Tuyệt vời!' : quizScore >= questions.length * 0.6 ? '👍 Khá tốt! Tiếp tục cố gắng!' : '📚 Cần ôn lại thêm nhé!'}</p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="card review-card">
                            <div className="review-empty">
                                <Brain size={40} style={{ color: 'var(--text-tertiary)' }} />
                                <h4>Tạo bài trắc nghiệm từ ghi chú</h4>
                                <p>AI sẽ tạo 5 câu hỏi từ từ vựng và ngữ pháp đã ghi chú.</p>
                                <p className="review-hint">Cần có ít nhất 1 ghi chú trong tab Notes.</p>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* ─── Conversation Tab ─── */}
            {activeTab === 'conversation' && (
                <div className="review-content animate-fade-in">
                    {chatMessages.length === 0 ? (
                        <div className="card review-card">
                            <div className="review-empty">
                                <MessageCircle size={40} style={{ color: 'var(--text-tertiary)' }} />
                                <h4>Luyện hội thoại với AI</h4>
                                <p>Chọn ngữ cảnh và bắt đầu nói chuyện!</p>
                            </div>

                            <div style={{ padding: '0 20px 16px' }}>
                                <div className="review-summary-controls" style={{ marginBottom: 12 }}>
                                    <select
                                        className="input"
                                        value={chatLang}
                                        onChange={e => setChatLang(e.target.value as Language)}
                                        style={{ maxWidth: 160 }}
                                    >
                                        <option value="japanese">🇯🇵 Tiếng Nhật</option>
                                        <option value="english">🇬🇧 Tiếng Anh</option>
                                    </select>
                                </div>

                                <div className="review-scenarios">
                                    {[
                                        { key: 'restaurant', label: '🍣 Nhà hàng' },
                                        { key: 'interview', label: '💼 Phỏng vấn' },
                                        { key: 'shopping', label: '🛒 Mua sắm' },
                                        { key: 'friendship', label: '🤝 Kết bạn' },
                                    ].map(s => (
                                        <button
                                            key={s.key}
                                            className={`review-scenario-chip ${chatScenario === s.key ? 'review-scenario-active' : ''}`}
                                            onClick={() => setChatScenario(s.key)}
                                        >
                                            {s.label}
                                        </button>
                                    ))}
                                </div>

                                <button
                                    onClick={startConversation}
                                    className="btn btn-primary"
                                    style={{ marginTop: 16, width: '100%' }}
                                    disabled={chatLoading}
                                >
                                    {chatLoading ? <><Loader2 size={16} className="spin" /> Đang kết nối...</> : '💬 Bắt đầu hội thoại'}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="chat-container card">
                                <div className="chat-messages">
                                    {chatMessages.map((msg, i) => (
                                        <div key={i} className={`chat-message ${msg.role === 'user' ? 'chat-message-user' : 'chat-message-ai'}`}>
                                            <div className="chat-bubble">
                                                {msg.content}
                                            </div>
                                        </div>
                                    ))}
                                    {chatLoading && (
                                        <div className="chat-message chat-message-ai">
                                            <div className="chat-bubble chat-typing">
                                                <Loader2 size={16} className="spin" /> Đang suy nghĩ...
                                            </div>
                                        </div>
                                    )}
                                    <div ref={chatEndRef} />
                                </div>

                                <div className="chat-input-bar">
                                    <input
                                        type="text"
                                        className="input chat-input"
                                        placeholder="Nhập tin nhắn..."
                                        value={chatInput}
                                        onChange={e => setChatInput(e.target.value)}
                                        onKeyDown={e => { if (e.key === 'Enter') sendMessage(); }}
                                        disabled={chatLoading}
                                    />
                                    <button
                                        onClick={sendMessage}
                                        className="btn btn-primary chat-send-btn"
                                        disabled={!chatInput.trim() || chatLoading}
                                    >
                                        <Send size={16} />
                                    </button>
                                </div>
                            </div>

                            <button
                                onClick={() => setChatMessages([])}
                                className="btn btn-secondary"
                                style={{ alignSelf: 'center' }}
                            >
                                Kết thúc & Bắt đầu mới
                            </button>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
