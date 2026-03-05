'use client';

import { useState } from 'react';
import { Link2, Search, Loader2, BookOpen, HelpCircle } from 'lucide-react';
import { useAI } from '@/hooks/useAI';

interface VideoResult {
    summary: string;
    vocabulary: { word: string; reading: string; meaning: string; example: string }[];
    grammar_patterns: { pattern: string; explanation: string; example: string }[];
    comprehension_questions: { question: string; answer: string }[];
    natural_phrases: { phrase: string; meaning: string; usage_tip: string }[];
}

type TabType = 'summary' | 'vocab' | 'grammar' | 'questions' | 'phrases';

export default function VideoPage() {
    const [url, setUrl] = useState('');
    const [language, setLanguage] = useState('japanese');
    const [activeTab, setActiveTab] = useState<TabType>('summary');
    const [result, setResult] = useState<VideoResult | null>(null);

    const { analyzeVideo, isLoading } = useAI();

    const handleAnalyze = async () => {
        if (!url.trim()) return;
        setResult(null);
        setActiveTab('summary');

        try {
            const data = await analyzeVideo(url, language);
            if (data && !data.error) {
                setResult(data as VideoResult);
            } else {
                alert(data?.error || 'Phân tích thất bại. Có thể do URL không hợp lệ hoặc không thể lấy phụ đề (transcript).');
            }
        } catch (e: any) {
            alert(e.message);
        }
    };

    const handleSaveVocab = (item: any) => {
        const vocabNotes = JSON.parse(localStorage.getItem('linguaflow-vocab') || '[]');
        const newNote = {
            id: Date.now().toString(),
            word: item.word,
            reading: item.reading || '',
            meaning: item.meaning || '',
            example: item.example || '',
            tags: ['video-analysis'],
            language: language,
            createdAt: new Date(),
        };
        localStorage.setItem('linguaflow-vocab', JSON.stringify([newNote, ...vocabNotes]));
        alert(`Đã lưu "${item.word}" vào sổ tay từ vựng!`);
    };

    const handleSaveGrammar = (item: any) => {
        const grammarNotes = JSON.parse(localStorage.getItem('linguaflow-grammar') || '[]');
        const newNote = {
            id: Date.now().toString(),
            pattern: item.pattern,
            explanation: item.explanation || '',
            examples: item.example ? [item.example] : [],
            difficulty: 'intermediate',
            language: language,
            createdAt: new Date(),
        };
        localStorage.setItem('linguaflow-grammar', JSON.stringify([newNote, ...grammarNotes]));
        alert(`Đã lưu ngữ pháp "${item.pattern}" vào sổ tay!`);
    };

    return (
        <div className="video-page">
            <div className="video-container">
                {/* Header */}
                <div className="video-header">
                    <h2 className="video-title">🎬 Phân tích Video</h2>
                    <p className="video-subtitle">Dán URL YouTube để AI phân tích từ vựng, ngữ pháp và nội dung cốt lõi</p>
                </div>

                {/* URL Input */}
                <div className="video-input-group">
                    <div className="video-url-wrapper">
                        <Link2 size={18} className="video-url-icon" />
                        <input
                            type="url"
                            className="video-url-input"
                            placeholder="https://www.youtube.com/watch?v=..."
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            disabled={isLoading}
                        />
                        {url && !isLoading && (
                            <button onClick={() => setUrl('')} className="video-url-clear">✕</button>
                        )}
                    </div>

                    <div className="video-options">
                        <select
                            className="input video-lang-select"
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                            disabled={isLoading}
                        >
                            <option value="japanese">🇯🇵 Tiếng Nhật</option>
                            <option value="english">🇬🇧 Tiếng Anh</option>
                        </select>

                        <button
                            onClick={handleAnalyze}
                            className="btn btn-primary video-analyze-btn"
                            disabled={!url.trim() || isLoading}
                        >
                            {isLoading ? <><Loader2 size={16} className="spin" /> Phân tích...</> : '🔍 Phân tích'}
                        </button>
                    </div>
                </div>

                {/* Results Section */}
                <div className="card video-results-card">
                    {!result && !isLoading ? (
                        <>
                            <div className="review-empty">
                                <Search size={40} style={{ color: 'var(--text-tertiary)', marginBottom: 12 }} />
                                <h4>Chưa có kết quả phân tích</h4>
                                <p>Dán URL YouTube và nhấn &ldquo;Phân tích&rdquo; để bắt đầu trích xuất nội dung bài học</p>
                            </div>

                            <div className="video-result-tabs-preview">
                                <span className="video-result-tab-preview">📝 Tóm tắt</span>
                                <span className="video-result-tab-preview">📚 Từ vựng</span>
                                <span className="video-result-tab-preview">🏗️ Ngữ pháp</span>
                                <span className="video-result-tab-preview">❓ Câu hỏi</span>
                                <span className="video-result-tab-preview">💬 Cụm từ</span>
                            </div>
                        </>
                    ) : isLoading ? (
                        <div className="review-empty" style={{ padding: '60px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <div className="spin" style={{ color: 'var(--primary)', marginBottom: 16 }}>
                                <Loader2 size={48} />
                            </div>
                            <h4>AI Đang Xem Video Của Bạn...</h4>
                            <p style={{ color: 'var(--text-secondary)' }}>Tiến trình này có thể mất từ 10-30 giây tùy vào độ dài video.</p>
                        </div>
                    ) : result ? (
                        <div className="video-result-content animate-fade-in">
                            <div className="notes-tabs" style={{ padding: '0 20px', borderBottom: '1px solid var(--border-primary)', backgroundColor: 'var(--surface)' }}>
                                <button className={`notes-tab ${activeTab === 'summary' ? 'notes-tab-active' : ''}`} onClick={() => setActiveTab('summary')}>📝 Tóm tắt</button>
                                <button className={`notes-tab ${activeTab === 'vocab' ? 'notes-tab-active' : ''}`} onClick={() => setActiveTab('vocab')}>📚 Từ vựng ({result.vocabulary?.length || 0})</button>
                                <button className={`notes-tab ${activeTab === 'grammar' ? 'notes-tab-active' : ''}`} onClick={() => setActiveTab('grammar')}>🏗️ Ngữ pháp ({result.grammar_patterns?.length || 0})</button>
                                <button className={`notes-tab ${activeTab === 'questions' ? 'notes-tab-active' : ''}`} onClick={() => setActiveTab('questions')}>❓ Câu hỏi ({result.comprehension_questions?.length || 0})</button>
                                <button className={`notes-tab ${activeTab === 'phrases' ? 'notes-tab-active' : ''}`} onClick={() => setActiveTab('phrases')}>💬 Cụm từ thông dụng</button>
                            </div>

                            <div style={{ padding: 24 }}>
                                {activeTab === 'summary' && (
                                    <div className="video-result-item animate-fade-in">
                                        <h3 style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}><BookOpen size={20} /> Tóm tắt nội dung</h3>
                                        <div className="review-summary-text" style={{ fontSize: '1rem', lineHeight: '1.6' }}>
                                            {result.summary}
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'vocab' && (
                                    <div className="video-result-grid animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                        {result.vocabulary?.map((v, i) => (
                                            <div key={i} className="card notes-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                <div>
                                                    <h3 style={{ fontSize: '1.25rem', marginBottom: 4 }}>{v.word} <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 'normal' }}>{v.reading}</span></h3>
                                                    <p style={{ fontWeight: 500, color: 'var(--text-primary)', marginBottom: 8 }}>{v.meaning}</p>
                                                    {v.example && <p style={{ fontSize: '0.9rem', color: 'var(--text-tertiary)', fontStyle: 'italic' }}>"{v.example}"</p>}
                                                </div>
                                                <button onClick={() => handleSaveVocab(v)} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.875rem' }}>+ Lưu</button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {activeTab === 'grammar' && (
                                    <div className="video-result-grid animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                        {result.grammar_patterns?.map((g, i) => (
                                            <div key={i} className="card notes-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                <div>
                                                    <h3 style={{ fontSize: '1.1rem', marginBottom: 8, color: 'var(--primary)' }}>{g.pattern}</h3>
                                                    <p style={{ fontWeight: 500, marginBottom: 8 }}>{g.explanation}</p>
                                                    {g.example && <p style={{ fontSize: '0.9rem', color: 'var(--text-tertiary)' }}>Ví dụ: {g.example}</p>}
                                                </div>
                                                <button onClick={() => handleSaveGrammar(g)} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.875rem' }}>+ Lưu</button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {activeTab === 'questions' && (
                                    <div className="video-result-grid animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                        {result.comprehension_questions?.map((q, i) => (
                                            <div key={i} className="card notes-card" style={{ padding: '16px 20px' }}>
                                                <p style={{ fontWeight: 600, marginBottom: 8, display: 'flex', gap: 8, alignItems: 'center' }}><HelpCircle size={18} color="var(--primary)" /> {q.question}</p>
                                                <div style={{ paddingLeft: 26 }}>
                                                    <p style={{ color: 'var(--text-secondary)' }}>💡 Trả lời: {q.answer}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {activeTab === 'phrases' && (
                                    <div className="video-result-grid animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                                        {result.natural_phrases?.map((p, i) => (
                                            <div key={i} className="card notes-card">
                                                <h3 style={{ fontSize: '1.1rem', marginBottom: 6 }}>💬 {p.phrase}</h3>
                                                <p style={{ fontWeight: 500, marginBottom: 6 }}>{p.meaning}</p>
                                                <p style={{ fontSize: '0.9rem', color: 'var(--text-tertiary)', backgroundColor: 'var(--background)', padding: 8, borderRadius: 6 }}>
                                                    Mẹo sử dụng: {p.usage_tip}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : null}
                </div>

                {/* Feature info */}
                {!result && (
                    <div className="card video-info-card animate-fade-in">
                        <h4>Mẹo sử dụng:</h4>
                        <div className="video-info-grid">
                            <div className="video-info-item">
                                <span>🌐</span>
                                <div>
                                    <strong>URL Hợp Lệ</strong>
                                    <p>Hỗ trợ các link youtube.com hoặc youtu.be có phụ đề/transcript (CC).</p>
                                </div>
                            </div>
                            <div className="video-info-item">
                                <span>💾</span>
                                <div>
                                    <strong>Lưu Trữ Nhanh</strong>
                                    <p>Bạn có thể lưu ngay từ vựng/ngữ pháp hay từ video vào Sổ Tay Ghi Chú.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
