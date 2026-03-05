'use client';

import { useState, useEffect, useMemo } from 'react';
import { LevelCard } from './LevelCard';
import { LevelDetailScreen } from './LevelDetailScreen';
import { DayItem, LevelStats, JLPTLevel, CEFRLevel, NoteCategory } from '../ImageScanner/types';

interface Props {
    onItemClick: (item: any) => void;
}

export function LevelsTab({ onItemClick }: Props) {
    const [activeSection, setActiveSection] = useState<'jp' | 'en'>('jp');
    const [selectedLevel, setSelectedLevel] = useState<{ level: string; label: string; language: 'jp' | 'en' } | null>(null);
    const [items, setItems] = useState<DayItem[]>([]);
    const [loading, setLoading] = useState(true);

    const categoryKeys: NoteCategory[] = [
        'jp_vocabulary', 'jp_kanji', 'jp_grammar', 'jp_conversation',
        'en_vocabulary', 'en_grammar'
    ];

    useEffect(() => {
        const loadData = () => {
            const allItems: DayItem[] = [];
            categoryKeys.forEach(cat => {
                const stored = localStorage.getItem(`notes_${cat}`);
                if (stored) {
                    const parsed = JSON.parse(stored);
                    parsed.forEach((it: any) => {
                        allItems.push({
                            id: it.id,
                            table: cat as any,
                            language: cat.startsWith('jp') ? 'jp' : 'en',
                            category_label: getCategoryLabel(cat),
                            display_text: it.word || it.kanji || it.pattern || it.title || '?',
                            meaning_vi: it.meaning_vi || it.explanation_vi || '',
                            level: (it.jlpt_level || it.cefr_level || 'none'),
                            level_confirmed: it.jlpt_confirmed || it.cefr_confirmed || false,
                            study_date: it.study_date || it.created_at?.split('T')[0] || ''
                        });
                    });
                }
            });
            setItems(allItems);
            setLoading(false);
        };
        loadData();
        window.addEventListener('storage_updated', loadData);
        return () => window.removeEventListener('storage_updated', loadData);
    }, []);

    const jpStats: LevelStats[] = useMemo(() => {
        const levels: { level: JLPTLevel, label: string, target: number }[] = [
            { level: 'N5', label: 'N5 · Sơ cấp 1', target: 800 },
            { level: 'N4', label: 'N4 · Sơ cấp 2', target: 1500 },
            { level: 'N3', label: 'N3 · Trung cấp', target: 3000 },
            { level: 'N2', label: 'N2 · Cao cấp 1', target: 6000 },
            { level: 'N1', label: 'N1 · Cao cấp 2', target: 10000 },
        ];

        return levels.map(l => {
            const levelItems = items.filter(it => it.language === 'jp' && it.level === l.level);
            return {
                level: l.level,
                label: l.label,
                total: levelItems.length,
                target: l.target,
                progress_percent: Math.min(100, (levelItems.length / l.target) * 100),
                breakdown: {
                    vocabulary: levelItems.filter(it => it.table === 'jp_vocabulary').length,
                    kanji: levelItems.filter(it => it.table === 'jp_kanji').length,
                    grammar: levelItems.filter(it => it.table === 'jp_grammar').length,
                    conversation: levelItems.filter(it => it.table === 'jp_conversation').length,
                }
            };
        });
    }, [items]);

    const enStats: LevelStats[] = useMemo(() => {
        const levels: { level: CEFRLevel, label: string, target: number }[] = [
            { level: 'A1', label: 'A1 · Beginner', target: 500 },
            { level: 'A2', label: 'A2 · Elementary', target: 1000 },
            { level: 'B1', label: 'B1 · Intermediate', target: 2000 },
            { level: 'B2', label: 'B2 · Upper Intermediate', target: 4000 },
            { level: 'C1', label: 'C1 · Advanced', target: 8000 },
            { level: 'C2', label: 'C2 · Proficiency', target: 15000 },
        ];

        return levels.map(l => {
            const levelItems = items.filter(it => it.language === 'en' && it.level === l.level);
            return {
                level: l.level,
                label: l.label,
                total: levelItems.length,
                target: l.target,
                progress_percent: Math.min(100, (levelItems.length / l.target) * 100),
                breakdown: {
                    vocabulary: levelItems.filter(it => it.table === 'en_vocabulary').length,
                    grammar: levelItems.filter(it => it.table === 'en_grammar').length,
                }
            };
        });
    }, [items]);

    if (selectedLevel) {
        const levelItems = items.filter(it => it.language === selectedLevel.language && it.level === selectedLevel.level);
        return (
            <LevelDetailScreen
                level={selectedLevel.level}
                label={selectedLevel.label}
                items={levelItems}
                language={selectedLevel.language}
                onBack={() => setSelectedLevel(null)}
                onItemClick={(item) => {
                    const stored = localStorage.getItem(`notes_${item.table}`);
                    if (stored) {
                        const items = JSON.parse(stored);
                        const original = items.find((it: any) => it.id === item.id);
                        if (original) onItemClick(original);
                    }
                }}
            />
        );
    }

    return (
        <div>
            {/* Header / Section Switcher */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
                <SectionButton
                    active={activeSection === 'jp'}
                    onClick={() => setActiveSection('jp')}
                    label="🇯🇵 Japanese (JLPT)"
                    color="#6366F1"
                />
                <SectionButton
                    active={activeSection === 'en'}
                    onClick={() => setActiveSection('en')}
                    label="🇺🇸 English (CEFR)"
                    color="#10B981"
                />
            </div>

            {/* Grid of Level Cards */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: 20
            }}>
                {(activeSection === 'jp' ? jpStats : enStats).map(stats => (
                    <LevelCard
                        key={stats.level}
                        stats={stats}
                        color={activeSection === 'jp' ? '#6366F1' : '#10B981'}
                        onClick={() => setSelectedLevel({ level: stats.level, label: stats.label, language: activeSection })}
                    />
                ))}
            </div>

            {/* Unclassified Section */}
            <div style={{ marginTop: 40, padding: 24, background: '#111', borderRadius: 20, border: '1px solid #222' }}>
                <h3 style={{ fontSize: 18, fontWeight: 700, margin: '0 0 16px 0', color: '#888' }}>Mục chưa phân loại / Không rõ</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    {items.filter(it => it.language === activeSection && it.level === 'none').slice(0, 10).map(it => (
                        <div
                            key={it.id}
                            onClick={() => {
                                const stored = localStorage.getItem(`notes_${it.table}`);
                                if (stored) {
                                    const items = JSON.parse(stored);
                                    const original = items.find((o: any) => o.id === it.id);
                                    if (original) onItemClick(original);
                                }
                            }}
                            style={{ padding: '6px 12px', background: '#1A1A1A', borderRadius: 8, border: '1px solid #333', fontSize: 13, cursor: 'pointer' }}
                        >
                            {it.display_text}
                        </div>
                    ))}
                    <button
                        onClick={() => setSelectedLevel({ level: 'none', label: 'Chưa phân loại', language: activeSection })}
                        style={{ background: 'none', border: 'none', color: activeSection === 'jp' ? '#6366F1' : '#10B981', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}
                    >
                        Xem tất cả...
                    </button>
                </div>
            </div>
        </div>
    );
}

function SectionButton({ active, onClick, label, color }: { active: boolean, onClick: () => void, label: string, color: string }) {
    return (
        <button
            onClick={onClick}
            style={{
                padding: '12px 20px', borderRadius: 12, border: active ? `1px solid ${color}` : '1px solid #2E2E2E',
                background: active ? `${color}15` : '#1A1A1A', color: active ? color : '#888',
                fontSize: 14, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s', flex: 1
            }}
        >
            {label}
        </button>
    );
}

function getCategoryLabel(cat: string): string {
    switch (cat) {
        case 'jp_vocabulary': return 'Từ vựng';
        case 'jp_kanji': return 'Hán tự';
        case 'jp_grammar': return 'Ngữ pháp';
        case 'jp_conversation': return 'Hội thoại';
        case 'en_vocabulary': return 'Vocabulary';
        case 'en_grammar': return 'Grammar';
        default: return 'Ghi chú';
    }
}
