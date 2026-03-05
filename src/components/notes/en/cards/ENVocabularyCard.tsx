'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Lightbulb } from 'lucide-react';
import { LanguageBadge } from '../../shared/LanguageBadge';
import { CEFRBadge } from '../../shared/CEFRBadge';
import { CardContextMenu } from '../../shared/CardContextMenu';
import { ENVocabExtracted } from '../../ImageScanner/types';

interface Props {
    data: ENVocabExtracted;
    onEdit: () => void;
    onDelete: () => void;
    onCopy: () => void;
    onMove: () => void;
}

export function ENVocabCard({ data, onEdit, onDelete, onCopy, onMove }: Props) {
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <div
            className={`card animate-fade-in ${isExpanded ? 'active-card' : ''}`}
            style={{
                cursor: 'pointer',
                padding: isExpanded ? '20px' : '12px 16px',
                transition: 'all 0.2s ease',
                borderLeft: '4px solid #10B981'
            }}
            onClick={() => setIsExpanded(!isExpanded)}
        >
            {/* Collapsed State */}
            {!isExpanded && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
                            <span style={{ fontSize: '1.125rem', fontWeight: 700 }}>{data.word}</span>
                            {data.word_type && <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>({data.word_type})</span>}
                        </div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                            {data.meaning_vi}
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <LanguageBadge language="english" />
                        <CEFRBadge level={data.tags?.find(t => /^[ABC][12]$/i.test(t)) || 'B1'} />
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
                                {data.pronunciation_ipa} {data.pronunciation_vi && `· "${data.pronunciation_vi}"`}
                            </p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <LanguageBadge language="english" />
                            <CEFRBadge level={data.tags?.find(t => /^[ABC][12]$/i.test(t)) || 'B1'} />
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
                        <div style={{ display: 'flex', gap: 16 }}>
                            {data.word_type && (
                                <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                    <strong>Loại từ:</strong> {data.word_type}
                                </p>
                            )}
                            {data.register && (
                                <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                    <strong>Văn phong:</strong> {data.register}
                                </p>
                            )}
                        </div>
                    </div>

                    {data.memory_hook && (
                        <div
                            style={{
                                background: 'rgba(16, 185, 129, 0.05)',
                                padding: '12px 16px',
                                borderRadius: '8px',
                                marginBottom: 20,
                                display: 'flex',
                                gap: 12,
                                alignItems: 'flex-start'
                            }}
                        >
                            <Lightbulb size={18} style={{ color: '#10B981', marginTop: 2, flexShrink: 0 }} />
                            <p style={{ margin: 0, fontSize: '0.875rem', lineHeight: 1.5 }}>
                                <strong>Mẹo nhớ:</strong> {data.memory_hook}
                            </p>
                        </div>
                    )}

                    {(data.synonyms || data.antonyms || data.collocations) && (
                        <div style={{ marginBottom: 24, padding: '16px', border: '1px solid var(--border-primary)', borderRadius: '10px', background: 'var(--bg-tertiary)' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 12 }}>
                                {data.synonyms && data.synonyms.length > 0 && (
                                    <div style={{ fontSize: '0.875rem' }}>
                                        <span style={{ color: '#10B981', fontWeight: 700 }}>🔗 Đồng nghĩa:</span> {data.synonyms.join(' · ')}
                                    </div>
                                )}
                                {data.antonyms && data.antonyms.length > 0 && (
                                    <div style={{ fontSize: '0.875rem' }}>
                                        <span style={{ color: 'var(--color-error)', fontWeight: 700 }}>🔗 Trái nghĩa:</span> {data.antonyms.join(' · ')}
                                    </div>
                                )}
                                {data.collocations && data.collocations.length > 0 && (
                                    <div style={{ fontSize: '0.875rem' }}>
                                        <span style={{ color: '#3B82F6', fontWeight: 700 }}>🔗 Collocations:</span>
                                        <ul style={{ margin: '4px 0 0 0', paddingLeft: '20px' }}>
                                            {data.collocations.map((col, i) => <li key={i}>{col}</li>)}
                                        </ul>
                                    </div>
                                )}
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
                                    <div style={{ fontSize: '1rem', fontWeight: 500, marginBottom: 2 }}>{ex.en}</div>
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
