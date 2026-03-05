'use client';

import { useState, useMemo, useEffect } from 'react';
import { ChevronLeft, CheckSquare, Square, AlertTriangle, Layers, Type, MessageSquare, BookOpen, Trash2 } from 'lucide-react';
import {
    ScanResult,
    NoteCategory,
    JPVocabExtracted,
    JPGrammarExtracted,
    JPConversationExtracted,
    ENVocabExtracted,
    ENGrammarExtracted,
    NoteList
} from './types';

interface Props {
    result: ScanResult;
    modelUsed: string;
    previewUrl: string | null;
    onBack: () => void;
    onSave: (items: any[], listId: string | null) => void;
}

type FlattenedItem = any; // Simplifying to avoid complex union issues in this step

export function ScanReviewStep({ result, modelUsed, previewUrl, onBack, onSave }: Props) {
    // Flatten initial items and add client-side properties
    const [items, setItems] = useState<FlattenedItem[]>(() => {
        const list: FlattenedItem[] = [];

        result.jp_vocabulary.forEach((v, idx) => list.push({ ...v, id: `jpv-${idx}`, selected: true, assigned_category: 'jp_vocabulary' }));
        result.jp_grammar.forEach((g, idx) => list.push({ ...g, id: `jpg-${idx}`, selected: true, assigned_category: 'jp_grammar' }));
        result.jp_conversation.forEach((c, idx) => list.push({ ...c, id: `jpc-${idx}`, selected: true, assigned_category: 'jp_conversation' }));
        result.en_vocabulary.forEach((v, idx) => list.push({ ...v, id: `env-${idx}`, selected: true, assigned_category: 'en_vocabulary' }));
        result.en_grammar.forEach((g, idx) => list.push({ ...g, id: `eng-${idx}`, selected: true, assigned_category: 'en_grammar' }));

        return list;
    });

    const [activeFilter, setActiveFilter] = useState<NoteCategory | 'all'>('all');
    const [targetListId, setTargetListId] = useState<string | null>(null);
    const [customLists, setCustomLists] = useState<NoteList[]>([]);

    useEffect(() => {
        const stored = localStorage.getItem('notes_custom_lists');
        if (stored) {
            const allLists = JSON.parse(stored);
            setCustomLists(allLists.filter((l: NoteList) => l.language === result.detected_language || result.detected_language === 'mixed'));
        }
    }, [result.detected_language]);

    const counts = useMemo(() => {
        return {
            all: items.length,
            jp_vocabulary: items.filter(i => i.assigned_category === 'jp_vocabulary').length,
            jp_grammar: items.filter(i => i.assigned_category === 'jp_grammar').length,
            jp_conversation: items.filter(i => i.assigned_category === 'jp_conversation').length,
            en_vocabulary: items.filter(i => i.assigned_category === 'en_vocabulary').length,
            en_grammar: items.filter(i => i.assigned_category === 'en_grammar').length,
            selected: items.filter(i => i.selected && i.assigned_category !== 'skip').length
        };
    }, [items]);

    const filteredItems = useMemo(() => {
        if (activeFilter === 'all') return items;
        return items.filter(item => item.assigned_category === activeFilter);
    }, [items, activeFilter]);

    const toggleSelect = (id: string) => {
        setItems(prev => prev.map(item => item.id === id ? { ...item, selected: !item.selected } : item));
    };

    const updateCategory = (id: string, cat: NoteCategory) => {
        setItems(prev => prev.map(item => item.id === id ? { ...item, assigned_category: cat } : item));
    };

    const selectAll = () => setItems(prev => prev.map(item => ({ ...item, selected: true })));
    const deselectAll = () => setItems(prev => prev.map(item => ({ ...item, selected: false })));

    const handleSaveItems = () => {
        const selected = items.filter(i => i.selected && i.assigned_category !== 'skip');
        onSave(selected, targetListId);
    };

    return (
        <div className="scan-review-step" style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 16 }}>
            {/* Header Info */}
            <div
                style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '12px 16px', background: 'var(--bg-tertiary)', borderRadius: 12
                }}
            >
                <button
                    onClick={onBack}
                    style={{
                        display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none',
                        color: 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer', fontSize: 13
                    }}
                >
                    <ChevronLeft size={16} /> Quay lại
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {customLists.length > 0 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-tertiary)' }}>LƯU VÀO:</span>
                            <select
                                value={targetListId || ''}
                                onChange={(e) => setTargetListId(e.target.value || null)}
                                style={{
                                    padding: '4px 8px', fontSize: 11, borderRadius: 6, border: '1px solid var(--border-primary)',
                                    background: 'var(--bg-secondary)', color: 'var(--text-primary)', outline: 'none'
                                }}
                            >
                                <option value="">Mặc định (Hệ thống)</option>
                                {customLists.map(l => (
                                    <option key={l.id} value={l.id}>{l.emoji} {l.name}</option>
                                ))}
                            </select>
                        </div>
                    )}
                    {previewUrl && <img src={previewUrl} alt="" style={{ width: 32, height: 32, borderRadius: 6, objectFit: 'cover' }} />}
                    <div style={{ fontSize: 12, lineHeight: 1.2 }}>
                        <div style={{ fontWeight: 700 }}>Tìm thấy {counts.all} mục</div>
                        <div style={{ color: 'var(--text-tertiary)' }}>Model: {modelUsed === 'gpt4o-vision' ? 'GPT-4o Vision' : 'Gemini'} ✓</div>
                    </div>
                </div>
            </div>

            {/* Filter Chips */}
            <div
                style={{
                    display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4,
                    scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch'
                }}
            >
                <FilterChip active={activeFilter === 'all'} label={`Tất cả (${counts.all})`} onClick={() => setActiveFilter('all')} color="#71717A" />
                <FilterChip active={activeFilter === 'jp_vocabulary'} label={`Từ vựng JP (${counts.jp_vocabulary})`} onClick={() => setActiveFilter('jp_vocabulary')} color="#6366F1" />
                <FilterChip active={activeFilter === 'jp_grammar'} label={`Ngữ pháp JP (${counts.jp_grammar})`} onClick={() => setActiveFilter('jp_grammar')} color="#6366F1" />
                <FilterChip active={activeFilter === 'jp_conversation'} label={`Hội thoại JP (${counts.jp_conversation})`} onClick={() => setActiveFilter('jp_conversation')} color="#6366F1" />
                <FilterChip active={activeFilter === 'en_vocabulary'} label={`Từ vựng EN (${counts.en_vocabulary})`} onClick={() => setActiveFilter('en_vocabulary')} color="#10B981" />
                <FilterChip active={activeFilter === 'en_grammar'} label={`Ngữ pháp EN (${counts.en_grammar})`} onClick={() => setActiveFilter('en_grammar')} color="#10B981" />
            </div>

            {/* Bulk Actions */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, borderBottom: '1px solid var(--border-primary)', paddingBottom: 8 }}>
                <div style={{ display: 'flex', gap: 12 }}>
                    <button onClick={selectAll} style={{ background: 'none', border: 'none', color: '#6366F1', fontWeight: 600, cursor: 'pointer' }}>Chọn hết</button>
                    <button onClick={deselectAll} style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', fontWeight: 600, cursor: 'pointer' }}>Bỏ chọn hết</button>
                </div>
                <div style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
                    Đã chọn: <span style={{ color: '#10B981' }}>{counts.selected}</span> / {counts.all}
                </div>
            </div>

            {/* Items Scrollable List */}
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 100 }}>
                {filteredItems.map(item => (
                    <ReviewItemCard
                        key={item.id}
                        item={item}
                        onToggle={() => toggleSelect(item.id)}
                        onCategoryChange={(cat) => updateCategory(item.id, cat)}
                        onUpdate={(updatedData) => {
                            setItems((prev: any[]) => prev.map(i => i.id === item.id ? { ...i, ...updatedData } : i));
                        }}
                    />
                ))}

                {filteredItems.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-tertiary)' }}>
                        <Layers size={48} style={{ opacity: 0.2, marginBottom: 12, display: 'block', margin: '0 auto' }} />
                        <p>Không có mục nào trong danh mục này</p>
                    </div>
                )}
            </div>

            {/* Fixed Save Bar */}
            <div
                style={{
                    position: 'absolute', bottom: -20, left: -20, right: -20,
                    padding: '24px 20px 32px 20px', background: 'var(--bg-secondary)',
                    borderTop: '1px solid var(--border-primary)', zIndex: 10,
                    display: 'flex', justifyContent: 'center'
                }}
            >
                <button
                    className="btn btn-primary"
                    disabled={counts.selected === 0}
                    onClick={handleSaveItems}
                    style={{
                        width: '100%', maxWidth: 400, padding: '14px',
                        borderRadius: 12, fontWeight: 700, fontSize: 16,
                        background: 'linear-gradient(135deg, #6366F1, #10B981)',
                        boxShadow: '0 8px 16px rgba(99, 102, 241, 0.25)',
                        border: 'none', color: 'white'
                    }}
                >
                    Lưu {counts.selected} mục đã chọn
                </button>
            </div>
        </div>
    );
}

// Logic components for Sub-sections

function FilterChip({ active, label, onClick, color }: { active: boolean; label: string; onClick: () => void; color: string }) {
    return (
        <button
            onClick={onClick}
            style={{
                padding: '6px 12px',
                borderRadius: 20,
                border: '1px solid',
                borderColor: active ? color : 'var(--border-primary)',
                background: active ? `${color}15` : 'transparent',
                color: active ? color : 'var(--text-secondary)',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s'
            }}
        >
            {label}
        </button>
    );
}

function ReviewItemCard({ item, onToggle, onCategoryChange, onUpdate }: {
    item: FlattenedItem;
    onToggle: () => void;
    onCategoryChange: (cat: NoteCategory) => void;
    onUpdate: (data: Partial<FlattenedItem>) => void;
}) {
    const isJP = item.assigned_category.startsWith('jp_');
    const isGrammar = item.assigned_category.includes('grammar');
    const isConv = item.assigned_category.includes('conversation');

    return (
        <div
            style={{
                border: '1px solid var(--border-primary)',
                borderRadius: 12,
                padding: 16,
                background: item.selected ? 'var(--bg-secondary)' : 'var(--bg-tertiary)',
                opacity: item.selected ? 1 : 0.6,
                transition: 'all 0.2s'
            }}
        >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
                <button
                    onClick={onToggle}
                    style={{
                        marginTop: 2, background: 'none', border: 'none', cursor: 'pointer',
                        color: item.selected ? '#6366F1' : 'var(--text-tertiary)'
                    }}
                >
                    {item.selected ? <CheckSquare size={20} /> : <Square size={20} />}
                </button>

                <div style={{ flex: 1 }}>
                    {/* Category Dropdown */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <select
                            value={item.assigned_category}
                            onChange={(e) => onCategoryChange(e.target.value as NoteCategory)}
                            style={{
                                fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 4,
                                border: '1px solid var(--border-primary)', background: 'var(--bg-tertiary)',
                                color: isJP ? '#6366F1' : '#10B981', outline: 'none'
                            }}
                        >
                            <option value="jp_vocabulary">TỪ VỰNG [JP]</option>
                            <option value="jp_grammar">NGỮ PHÁP [JP]</option>
                            <option value="jp_conversation">HỘI THOẠI [JP]</option>
                            <option value="en_vocabulary">VOCABULARY [EN]</option>
                            <option value="en_grammar">GRAMMAR [EN]</option>
                            <option value="skip">BỎ QUA</option>
                        </select>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: (item as any).confidence < 0.7 ? '#EF4444' : '#10B981', fontWeight: 600 }}>
                            {(item as any).confidence < 0.7 && <AlertTriangle size={12} />}
                            {Math.round(((item as any).confidence || 1) * 100)}%
                        </div>
                    </div>

                    {/* Editable Fields */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <input
                            style={{
                                fontSize: '1rem', fontWeight: 700, border: 'none', background: 'transparent',
                                width: '100%', padding: '2px 4px', borderBottom: '1px solid transparent'
                            }}
                            value={(item as any).word || (item as any).pattern || (item as any).title || ''}
                            onChange={(e) => {
                                const key = (item as any).word !== undefined ? 'word' : ((item as any).pattern !== undefined ? 'pattern' : 'title');
                                onUpdate({ [key]: e.target.value });
                            }}
                            placeholder="Tiêu đề/Từ..."
                        />

                        {/* JP specific: reading */}
                        {isJP && !isConv && (
                            <input
                                style={{ fontSize: 13, border: 'none', background: 'transparent', color: 'var(--text-tertiary)', width: '100%', padding: '2px 4px' }}
                                value={(item as any).reading_hiragana || (item as any).pattern_romaji || ''}
                                onChange={(e) => {
                                    const key = (item as any).reading_hiragana !== undefined ? 'reading_hiragana' : 'pattern_romaji';
                                    onUpdate({ [key]: e.target.value });
                                }}
                                placeholder="Phiên âm..."
                            />
                        )}

                        <textarea
                            style={{
                                fontSize: 14, border: 'none', background: 'transparent', color: 'var(--text-secondary)',
                                width: '100%', padding: '2px 4px', resize: 'none', minHeight: '1.5em'
                            }}
                            rows={1}
                            value={(item as any).meaning_vi || (item as any).explanation_vi || (item as any).scenario_vi || ''}
                            onChange={(e) => {
                                const key = (item as any).meaning_vi !== undefined ? 'meaning_vi' : ((item as any).explanation_vi !== undefined ? 'explanation_vi' : 'scenario_vi');
                                onUpdate({ [key]: e.target.value });
                            }}
                            placeholder="Nghĩa/Giải thích..."
                        />

                        {(item as any).confidence < 0.7 && (
                            <div style={{ fontSize: 10, color: '#EF4444', fontStyle: 'italic' }}>
                                * AI có độ tin cậy thấp, hãy kiểm tra kỹ dữ liệu.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
