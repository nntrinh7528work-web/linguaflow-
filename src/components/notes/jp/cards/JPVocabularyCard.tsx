'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Lightbulb } from 'lucide-react';
import { LanguageBadge } from '../../shared/LanguageBadge';
import { JLPTBadge } from '../../shared/JLPTBadge';
import { CardContextMenu } from '../../shared/CardContextMenu';
import { JPVocabExtracted, KanjiInfo } from '../../ImageScanner/types';

interface Props {
    data: JPVocabExtracted;
    onEdit: () => void;
    onDelete: () => void;
    onCopy: () => void;
    onMove: () => void;
}

export function JPVocabCard({ data, onEdit, onDelete, onCopy, onMove }: Props) {
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <div
            className={`card animate-fade-in ${isExpanded ? 'active-card' : ''}`}
            style={{
                cursor: 'pointer',
                padding: isExpanded ? '20px' : '12px 16px',
                transition: 'all 0.2s ease',
                borderLeft: '4px solid #6366F1'
            }}
            onClick={() => setIsExpanded(!isExpanded)}
        >
            {/* Collapsed State */}
            {!isExpanded && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
                            <span style={{ fontSize: '1.125rem', fontWeight: 700 }}>{data.word}</span>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{data.reading_hiragana}</span>
                        </div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                            {data.meaning_vi}
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <LanguageBadge language="japanese" />
                        <JLPTBadge level={data.jlpt_level} />
                        {data.word_type && <span className="badge badge-secondary" style={{ fontSize: '10px' }}>[{data.word_type}]</span>}
                        <CardContextMenu
                            onEdit={onEdit}
                            onDelete={onDelete}
                            onCopy={onCopy}
                            onMove={onMove}
                        />
                        <ChevronDown size={16} style={{ color: 'var(--text-tertiary)' }} />
                    </div>
                </div>
            )}

            {/* Expanded State */}
            {isExpanded && (
                <div onClick={(e) => e.stopPropagation()}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                        <div>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0 0 4px 0' }}>{data.word}</h2>
                            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                                {data.reading_hiragana} {data.reading_romaji && `· ${data.reading_romaji}`}
                            </p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <LanguageBadge language="japanese" />
                            <JLPTBadge level={data.jlpt_level} />
                            <CardContextMenu
                                onEdit={onEdit}
                                onDelete={onDelete}
                                onCopy={onCopy}
                                onMove={onMove}
                            />
                            <button
                                className="btn-toggle"
                                onClick={() => setIsExpanded(false)}
                                style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}
                            >
                                <ChevronUp size={20} />
                            </button>
                        </div>
                    </div>

                    <div style={{ marginBottom: 20 }}>
                        <p style={{ margin: '0 0 8px 0', fontSize: '1rem' }}>
                            <strong>Nghĩa:</strong> {data.meaning_vi}
                        </p>
                        {data.word_type && (
                            <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                <strong>Loại từ:</strong> {data.word_type}
                            </p>
                        )}
                    </div>

                    {data.memory_hook && (
                        <div
                            style={{
                                background: 'rgba(99, 102, 241, 0.05)',
                                padding: '12px 16px',
                                borderRadius: '8px',
                                marginBottom: 20,
                                display: 'flex',
                                gap: 12,
                                alignItems: 'flex-start'
                            }}
                        >
                            <Lightbulb size={18} style={{ color: '#6366F1', marginTop: 2, flexShrink: 0 }} />
                            <p style={{ margin: 0, fontSize: '0.875rem', lineHeight: 1.5 }}>
                                <strong>Mẹo nhớ:</strong> {data.memory_hook}
                            </p>
                        </div>
                    )}

                    {data.has_kanji && data.kanji_list && data.kanji_list.length > 0 && (
                        <div style={{ marginBottom: 24 }}>
                            <h3 style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                                🔤 KANJI TRONG TỪ NÀY
                            </h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                {data.kanji_list.map((kanji, idx) => (
                                    <KanjiSubCard key={idx} kanji={kanji} />
                                ))}
                            </div>
                        </div>
                    )}

                    <div style={{ marginBottom: 24 }}>
                        <h3 style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>
                            📝 VÍ DỤ CÂU
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {data.example_sentences.map((ex, idx) => (
                                <div key={idx} style={{ paddingLeft: 12, borderLeft: '2px solid var(--border-primary)' }}>
                                    <div style={{ fontSize: '1rem', fontWeight: 500, marginBottom: 2 }}>{ex.jp}</div>
                                    {ex.romaji && <div style={{ fontSize: '0.8125rem', color: 'var(--text-tertiary)', marginBottom: 2 }}>{ex.romaji}</div>}
                                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>→ {ex.vi}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 16, borderTop: '1px solid var(--border-primary)' }}>
                        <div style={{ display: 'flex', gap: 6 }}>
                            {data.tags && data.tags.map(tag => (
                                <span key={tag} style={{ fontSize: '10px', color: 'var(--text-tertiary)' }}>#{tag}</span>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function KanjiSubCard({ kanji }: { kanji: KanjiInfo }) {
    return (
        <div
            style={{
                border: '1px solid var(--border-primary)',
                borderRadius: '8px',
                padding: '12px'
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>{kanji.kanji}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        ({kanji.jlpt_level && `${kanji.jlpt_level} · `}{kanji.stroke_count} nét)
                    </span>
                </div>
                <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{kanji.meaning_vi}</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: '0.8125rem' }}>
                <div>
                    <div style={{ color: 'var(--text-tertiary)', marginBottom: 2 }}>On'yomi:</div>
                    <div>{kanji.onyomi.join(' · ')}</div>
                </div>
                <div>
                    <div style={{ color: 'var(--text-tertiary)', marginBottom: 2 }}>Kun'yomi:</div>
                    <div>{kanji.kunyomi.join(' · ')}</div>
                </div>
            </div>

            {kanji.example_words && kanji.example_words.length > 0 && (
                <div style={{ marginTop: 8, fontSize: '0.8125rem' }}>
                    <span style={{ color: 'var(--text-tertiary)' }}>Từ chứa kanji: </span>
                    <span>{kanji.example_words.join(' · ')}</span>
                </div>
            )}
        </div>
    );
}
