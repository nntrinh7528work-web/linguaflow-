'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, MessageSquare, BookOpen, PenTool } from 'lucide-react';
import { LanguageBadge } from '../../shared/LanguageBadge';
import { JLPTBadge } from '../../shared/JLPTBadge';
import { DifficultyBadge, DifficultyLevel } from '../../shared/DifficultyBadge';
import { CardContextMenu } from '../../shared/CardContextMenu';
import { JPConversationExtracted } from '../../ImageScanner/types';

interface Props {
    data: JPConversationExtracted;
    onEdit: () => void;
    onDelete: () => void;
    onCopy: () => void;
    onMove: () => void;
}

export function JPConversationCard({ data, onEdit, onDelete, onCopy, onMove }: Props) {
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
                            <span style={{ fontSize: '1.125rem', fontWeight: 700 }}>💬 {data.title}</span>
                        </div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                            {data.dialogue.length} lượt thoại · {data.key_vocabulary.length} từ vựng chính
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
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0 0 4px 0' }}>💬 {data.title}</h2>
                            {data.scenario_vi && (
                                <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Bối cảnh: {data.scenario_vi}</p>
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
                        <h3 style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <MessageSquare size={14} />🗣️ HỘI THOẠI
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                            {data.dialogue.map((line, idx) => (
                                <div key={idx} style={{ display: 'flex', gap: 12 }}>
                                    <div
                                        style={{
                                            width: 28, height: 28, borderRadius: '50%', background: 'var(--bg-tertiary)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', flexShrink: 0
                                        }}
                                    >
                                        {line.speaker}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontSize: '1rem', fontWeight: 500, marginBottom: 2 }}>{line.jp}</div>
                                        <div style={{ fontSize: '0.8125rem', color: 'var(--text-tertiary)', marginBottom: 2 }}>{line.romaji}</div>
                                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>→ {line.vi}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
                        <div>
                            <h3 style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                                <BookOpen size={12} />📚 TỪ VỰNG CHÍNH
                            </h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                {data.key_vocabulary.map((v, idx) => (
                                    <div key={idx} style={{ fontSize: '0.875rem' }}>
                                        <span style={{ fontWeight: 600 }}>· {v.word}</span>
                                        <span style={{ color: 'var(--text-secondary)' }}> → {v.meaning_vi}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div>
                            <h3 style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                                <PenTool size={12} />🏗️ NGỮ PHÁP CHÍNH
                            </h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                {data.key_grammar.map((g, idx) => (
                                    <div key={idx} style={{ fontSize: '0.875rem' }}>
                                        <span style={{ fontWeight: 600 }}>· {g.pattern}</span>
                                        <span style={{ color: 'var(--text-secondary)' }}> → {g.explanation_vi}</span>
                                    </div>
                                ))}
                            </div>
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
