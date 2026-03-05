'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Info } from 'lucide-react';
import { LanguageBadge } from '../../shared/LanguageBadge';
import { JLPTBadge } from '../../shared/JLPTBadge';
import { DifficultyBadge, DifficultyLevel } from '../../shared/DifficultyBadge';
import { CardContextMenu } from '../../shared/CardContextMenu';
import { JPGrammarExtracted } from '../../ImageScanner/types';

interface Props {
    data: JPGrammarExtracted;
    onEdit: () => void;
    onDelete: () => void;
    onCopy: () => void;
    onMove: () => void;
}

export function JPGrammarCard({ data, onEdit, onDelete, onCopy, onMove }: Props) {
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
                            <span style={{ fontSize: '1.125rem', fontWeight: 700 }}>{data.pattern}</span>
                        </div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                            {data.explanation_vi}
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <LanguageBadge language="japanese" />
                        <JLPTBadge level={data.jlpt_level} />
                        <DifficultyBadge level={data.difficulty as DifficultyLevel} />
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
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0 0 4px 0' }}>{data.pattern}</h2>
                            {data.pattern_romaji && (
                                <p style={{ color: 'var(--text-secondary)', margin: 0 }}>({data.pattern_romaji})</p>
                            )}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <LanguageBadge language="japanese" />
                            <JLPTBadge level={data.jlpt_level} />
                            <DifficultyBadge level={data.difficulty as DifficultyLevel} />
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

                    <div style={{ marginBottom: 24, borderTop: '1px solid var(--border-primary)', paddingTop: 16 }}>
                        <h3 style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Info size={14} /> GIẢI THÍCH
                        </h3>
                        <p style={{ margin: '0 0 12px 0', fontSize: '0.9375rem', lineHeight: 1.6 }}>
                            {data.explanation_vi}
                        </p>
                        {data.usage_notes && (
                            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', background: 'var(--bg-tertiary)', padding: '12px', borderRadius: '8px' }}>
                                <strong>Ghi chú:</strong> {data.usage_notes}
                            </div>
                        )}
                    </div>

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
