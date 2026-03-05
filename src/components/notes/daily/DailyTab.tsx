'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { Search, Filter, Calendar as CalIcon } from 'lucide-react';
import { MiniCalendar } from './MiniCalendar';
import { DayCard } from './DayCard';
import { DaySummary, DayItem, NoteCategory } from '../ImageScanner/types';

interface Props {
    searchQuery: string;
    onItemClick: (item: any) => void;
}

export function DailyTab({ searchQuery, onItemClick }: Props) {
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [summaries, setSummaries] = useState<DaySummary[]>([]);
    const [activities, setActivities] = useState<{ [date: string]: { jp: boolean; en: boolean } }>({});
    const [loading, setLoading] = useState(true);
    const dayRefs = useRef<{ [date: string]: HTMLDivElement | null }>({});

    const categoryKeys: NoteCategory[] = [
        'jp_vocabulary', 'jp_kanji', 'jp_grammar', 'jp_conversation',
        'en_vocabulary', 'en_grammar'
    ];

    useEffect(() => {
        const loadData = () => {
            const allItems: DayItem[] = [];
            const activityMap: { [date: string]: { jp: boolean; en: boolean } } = {};

            categoryKeys.forEach(cat => {
                const stored = localStorage.getItem(`notes_${cat}`);
                if (stored) {
                    const items = JSON.parse(stored);
                    items.forEach((it: any) => {
                        const date = it.study_date || it.created_at?.split('T')[0] || new Date().toISOString().split('T')[0];

                        const dayItem: DayItem = {
                            id: it.id,
                            table: cat as any,
                            language: cat.startsWith('jp') ? 'jp' : 'en',
                            category_label: getCategoryLabel(cat),
                            display_text: it.word || it.kanji || it.pattern || it.title || 'Không có tiêu đề',
                            meaning_vi: it.meaning_vi || it.explanation_vi || '',
                            level: (it.jlpt_level || it.cefr_level || 'none'),
                            level_confirmed: it.jlpt_confirmed || it.cefr_confirmed || false,
                            study_date: date
                        };
                        allItems.push(dayItem);

                        if (!activityMap[date]) activityMap[date] = { jp: false, en: false };
                        if (dayItem.language === 'jp') activityMap[date].jp = true;
                        if (dayItem.language === 'en') activityMap[date].en = true;
                    });
                }
            });

            // Group by date
            const grouped = allItems.reduce((acc: { [date: string]: DayItem[] }, item) => {
                const date = item.study_date;
                if (!acc[date]) acc[date] = [];
                acc[date].push(item);
                return acc;
            }, {});

            const newSummaries: DaySummary[] = Object.entries(grouped).map(([date, items]) => {
                const jpItems = items.filter(it => it.language === 'jp');
                const enItems = items.filter(it => it.language === 'en');

                return {
                    date,
                    display_date: formatVietnameseDate(date),
                    pomodoro_minutes: 0, // In real app, fetch from study_sessions
                    total_items: items.length,
                    jp_items: jpItems.length,
                    en_items: enItems.length,
                    breakdown: {
                        jp_vocabulary: jpItems.filter(it => it.table === 'jp_vocabulary').length,
                        jp_kanji: jpItems.filter(it => it.table === 'jp_kanji').length,
                        jp_grammar: jpItems.filter(it => it.table === 'jp_grammar').length,
                        jp_conversation: jpItems.filter(it => it.table === 'jp_conversation').length,
                        en_vocabulary: enItems.filter(it => it.table === 'en_vocabulary').length,
                        en_grammar: enItems.filter(it => it.table === 'en_grammar').length,
                    },
                    items: items.sort((a, b) => a.display_text.localeCompare(b.display_text))
                };
            }).sort((a, b) => b.date.localeCompare(a.date));

            setSummaries(newSummaries);
            setActivities(activityMap);
            setLoading(false);
        };

        loadData();
        window.addEventListener('storage_updated', loadData);
        return () => window.removeEventListener('storage_updated', loadData);
    }, []);

    const filteredSummaries = useMemo(() => {
        if (!searchQuery) return summaries;
        const q = searchQuery.toLowerCase();
        return summaries.map(s => ({
            ...s,
            items: s.items.filter(it =>
                it.display_text.toLowerCase().includes(q) ||
                it.meaning_vi.toLowerCase().includes(q)
            )
        })).filter(s => s.items.length > 0);
    }, [summaries, searchQuery]);

    const scrollToDate = (date: string) => {
        setSelectedDate(date);
        const el = dayRefs.current[date];
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    if (loading) return <div className="skeleton" style={{ height: 400, width: '100%' }} />;

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 24, alignItems: 'start' }}>
            {/* Sidebar with Mini Calendar */}
            <div style={{ position: 'sticky', top: 20 }}>
                <MiniCalendar
                    activities={activities}
                    selectedDate={selectedDate}
                    onDateSelect={scrollToDate}
                />

                <div style={{ marginTop: 24, padding: 16, background: '#1A1A1A', borderRadius: 16, border: '1px solid #2E2E2E' }}>
                    <h4 style={{ fontSize: 13, fontWeight: 700, color: '#666', marginBottom: 16, textTransform: 'uppercase' }}>Thống kê chung</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                            <span style={{ color: '#AAA' }}>Tổng số mục:</span>
                            <span style={{ fontWeight: 700 }}>{summaries.reduce((a, b) => a + b.total_items, 0)}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                            <span style={{ color: '#6366F1' }}>Tiếng Nhật [JP]:</span>
                            <span style={{ fontWeight: 700 }}>{summaries.reduce((a, b) => a + b.jp_items, 0)}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                            <span style={{ color: '#10B981' }}>Tiếng Anh [ENG]:</span>
                            <span style={{ fontWeight: 700 }}>{summaries.reduce((a, b) => a + b.en_items, 0)}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* List of Days */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {filteredSummaries.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '100px 0', border: '2px dashed #2E2E2E', borderRadius: 20 }}>
                        <CalIcon size={48} style={{ color: '#333', marginBottom: 16 }} />
                        <h3 style={{ color: '#666' }}>Không có hoạt động nào</h3>
                        <p style={{ color: '#444' }}>{searchQuery ? `Không tìm thấy kết quả cho "${searchQuery}"` : 'Hãy bắt đầu học để ghi lại lịch sử!'}</p>
                    </div>
                ) : (
                    filteredSummaries.map(summary => (
                        <div
                            key={summary.date}
                            ref={el => { dayRefs.current[summary.date] = el; }}
                            style={{ scrollMarginTop: 20 }}
                        >
                            <DayCard
                                summary={summary}
                                onItemClick={(item) => {
                                    // Map back to original item structure if needed
                                    const stored = localStorage.getItem(`notes_${item.table}`);
                                    if (stored) {
                                        const items = JSON.parse(stored);
                                        const original = items.find((it: any) => it.id === item.id);
                                        if (original) onItemClick(original);
                                    }
                                }}
                                defaultExpanded={summary.date === selectedDate}
                            />
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

// Helpers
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

function formatVietnameseDate(dateStr: string): string {
    const d = new Date(dateStr);
    const weekdays = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
    const isToday = new Date().toISOString().split('T')[0] === dateStr;
    const isYesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0] === dateStr;

    const prefix = isToday ? 'Hôm nay · ' : (isYesterday ? 'Hôm qua · ' : '');
    return `${prefix}${weekdays[d.getDay()]}, ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
}
