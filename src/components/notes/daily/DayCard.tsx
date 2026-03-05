'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Clock, BookOpen, ChevronRight } from 'lucide-react';
import { DaySummary, DayItem } from '../ImageScanner/types';
import { DayItemRow } from './DayItemRow';

interface Props {
    summary: DaySummary;
    onItemClick: (item: DayItem) => void;
    defaultExpanded?: boolean;
}

export function DayCard({ summary, onItemClick, defaultExpanded = false }: Props) {
    const [isExpanded, setIsExpanded] = useState(defaultExpanded);

    const jpItems = summary.items.filter(it => it.language === 'jp');
    const enItems = summary.items.filter(it => it.language === 'en');

    const renderSection = (title: string, icon: string, items: DayItem[], color: string) => {
        if (items.length === 0) return null;

        const categories = Array.from(new Set(items.map(it => it.category_label)));

        return (
            <div style={{ marginBottom: 24 }}>
                <div style={{
                    fontSize: 12, fontWeight: 700, color: '#666', textTransform: 'uppercase',
                    letterSpacing: '0.05em', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8
                }}>
                    <span style={{ height: 1, flex: 1, background: '#2E2E2E' }} />
                    <span style={{ color }}>{icon} {title} ({items.length} mục)</span>
                    <span style={{ height: 1, flex: 1, background: '#2E2E2E' }} />
                </div>

                {categories.map(cat => (
                    <div key={cat} style={{ marginBottom: 16 }}>
                        <h4 style={{ fontSize: 13, fontWeight: 700, color: '#AAA', marginBottom: 8, paddingLeft: 8 }}>
                            {cat} ({items.filter(it => it.category_label === cat).length})
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            {items.filter(it => it.category_label === cat).map(item => (
                                <DayItemRow key={item.id} item={item} onClick={() => onItemClick(item)} />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div style={{
            background: '#1A1A1A', borderRadius: 16, border: '1px solid #2E2E2E',
            overflow: 'hidden', marginBottom: 16, transition: 'all 0.3s'
        }}>
            {/* Header (Collapsed View) */}
            <div
                onClick={() => setIsExpanded(!isExpanded)}
                style={{
                    padding: '16px 20px', cursor: 'pointer', display: 'flex',
                    alignItems: 'center', justifyContent: 'space-between',
                    background: isExpanded ? 'rgba(255,255,255,0.02)' : 'transparent'
                }}
            >
                <div>
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: 'white', margin: '0 0 4px 0' }}>
                        {summary.display_date}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#888', fontSize: 12 }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Clock size={14} /> {summary.pomodoro_minutes} phút
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <BookOpen size={14} /> {summary.total_items} mục
                        </span>
                        {summary.jp_items > 0 && <span style={{ color: '#6366F1', fontWeight: 600 }}>[JP] ×{summary.jp_items}</span>}
                        {summary.en_items > 0 && <span style={{ color: '#10B981', fontWeight: 600 }}>[ENG] ×{summary.en_items}</span>}
                    </div>
                </div>
                {isExpanded ? <ChevronUp size={20} color="#666" /> : <ChevronDown size={20} color="#666" />}
            </div>

            {/* Content (Expanded View) */}
            {isExpanded && (
                <div style={{ padding: '0 20px 20px 20px', borderTop: '1px solid #2E2E2E' }}>
                    <div style={{ paddingTop: 20 }}>
                        {renderSection('[JP] Japanese', '🇯🇵', jpItems, '#6366F1')}
                        {renderSection('[ENG] English', '🇺🇸', enItems, '#10B981')}
                    </div>
                    <button
                        onClick={() => setIsExpanded(false)}
                        style={{
                            width: '100%', padding: '10px', background: 'rgba(255,255,255,0.02)',
                            border: '1px solid #2E2E2E', borderRadius: 10, color: '#888',
                            fontSize: 13, fontWeight: 600, cursor: 'pointer', marginTop: 8
                        }}
                    >
                        Thu gọn
                    </button>
                </div>
            )}
        </div>
    );
}
