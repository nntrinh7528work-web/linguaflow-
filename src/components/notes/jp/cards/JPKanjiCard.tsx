'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Book } from 'lucide-react';
import { JLPTBadge } from '../../shared/JLPTBadge';
import { CardContextMenu } from '../../shared/CardContextMenu';
import { KanjiInfo } from '../../ImageScanner/types';

interface Props {
    data: KanjiInfo;
    onEdit: () => void;
    onDelete: () => void;
    onCopy: () => void;
    onMove: () => void;
}

export function JPKanjiCard({ data, onEdit, onDelete, onCopy, onMove }: Props) {
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <div
            className={`card animate-fade-in ${isExpanded ? 'active-card' : ''}`}
            style={{
                cursor: 'pointer',
                padding: isExpanded ? '20px' : '15px 20px',
                transition: 'all 0.2s ease',
                borderLeft: '4px solid #F59E0B'
            }}
            onClick={() => setIsExpanded(!isExpanded)}
        >
            {!isExpanded ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                        <span style={{ fontSize: '2.5rem', fontWeight: 700, lineHeight: 1, fontFamily: '"Sawarabi Mincho", serif' }}>
                            {data.kanji}
                        </span>
                        <div>
                            <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>{data.meaning_vi}</div>
                            <div style={{ fontSize: '0.8125rem', color: 'var(--text-tertiary)' }}>
                                {data.onyomi.length > 0 && `ON: ${data.onyomi.join(', ')}`}
                                {data.kunyomi.length > 0 && ` | KUN: ${data.kunyomi.join(', ')}`}
                            </div>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <JLPTBadge level={data.jlpt_level || 'N3'} />
                        <CardContextMenu
                            onEdit={onEdit}
                            onDelete={onDelete}
                            onCopy={onCopy}
                            onMove={onMove}
                        />
                        <ChevronDown size={18} style={{ color: 'var(--text-tertiary)' }} />
                    </div>
                </div>
            ) : (
                <div onClick={e => e.stopPropagation()}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
                        <div style={{ display: 'flex', gap: 24 }}>
                            <div style={{
                                width: 100, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                background: 'var(--bg-tertiary)', borderRadius: 16, border: '1px solid var(--border-primary)',
                                fontSize: '4rem', fontWeight: 700, boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.1)'
                            }}>
                                {data.kanji}
                            </div>
                            <div>
                                <h2 style={{ fontSize: '1.75rem', fontWeight: 700, margin: '0 0 4px 0' }}>{data.meaning_vi}</h2>
                                <div style={{ display: 'flex', gap: 12 }}>
                                    <JLPTBadge level={data.jlpt_level || 'N3'} />
                                    <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}><strong>Số nét:</strong> {data.stroke_count}</span>
                                </div>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                            <CardContextMenu
                                onEdit={onEdit}
                                onDelete={onDelete}
                                onCopy={onCopy}
                                onMove={onMove}
                            />
                            <button onClick={() => setIsExpanded(false)} style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}>
                                <ChevronUp size={24} />
                            </button>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
                        <div style={{ background: 'var(--bg-tertiary)', padding: 16, borderRadius: 12 }}>
                            <h4 style={{ fontSize: 11, fontWeight: 700, color: '#F59E0B', textTransform: 'uppercase', marginBottom: 8 }}>Âm Onyomi (Hán)</h4>
                            <p style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{data.onyomi.join(' ・ ')}</p>
                        </div>
                        <div style={{ background: 'var(--bg-tertiary)', padding: 16, borderRadius: 12 }}>
                            <h4 style={{ fontSize: 11, fontWeight: 700, color: '#10B981', textTransform: 'uppercase', marginBottom: 8 }}>Âm Kunyomi (Nhật)</h4>
                            <p style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{data.kunyomi.join(' ・ ')}</p>
                        </div>
                    </div>

                    {data.example_words && data.example_words.length > 0 && (
                        <div style={{ marginBottom: 24 }}>
                            <h4 style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                                <Book size={14} /> TỪ VỰNG LIÊN QUAN
                            </h4>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10 }}>
                                {data.example_words?.map((word, i) => (
                                    <div key={i} style={{ padding: '8px 12px', border: '1px solid var(--border-primary)', borderRadius: 8, fontSize: 14 }}>
                                        <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{word}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
