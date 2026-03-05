'use client';

import { X, Search, ChevronRight, Inbox, Folder, Languages, Type } from 'lucide-react';
import { useState, useEffect } from 'react';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onMove: (target: { language: string, category: string, listId?: string }) => void;
    currentItem: any;
    customLists: any[];
}

export function MoveItemModal({ isOpen, onClose, onMove, currentItem, customLists }: Props) {
    const [activeLang, setActiveLang] = useState(currentItem?.language || 'japanese');
    const [activeCategory, setActiveCategory] = useState(currentItem?.assigned_category || 'jp_vocabulary');
    const [selectedListId, setSelectedListId] = useState<string | undefined>(currentItem?.list_id);

    if (!isOpen) return null;

    const categories = activeLang === 'japanese'
        ? [
            { id: 'jp_vocabulary', label: 'Từ vựng' },
            { id: 'jp_kanji', label: 'Hán tự' },
            { id: 'jp_grammar', label: 'Ngữ pháp' },
            { id: 'jp_conversation', label: 'Hội thoại' }
        ]
        : [
            { id: 'en_vocabulary', label: 'Từ vựng' },
            { id: 'en_grammar', label: 'Ngữ pháp' }
        ];

    const filteredLists = customLists.filter(l => l.language === activeLang);

    const handleDone = () => {
        onMove({
            language: activeLang,
            category: activeCategory,
            listId: selectedListId
        });
        onClose();
    };

    return (
        <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1200 }}>
            <div
                className="modal-content animate-slide-up"
                onClick={(e) => e.stopPropagation()}
                style={{
                    width: '95%', maxWidth: 440, background: '#1A1A1A', border: '1px solid #2E2E2E', borderRadius: 16, padding: 24
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                    <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Di chuyển sang...</h2>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}>
                        <X size={20} />
                    </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                    {/* Language Toggle */}
                    <div style={{ display: 'flex', background: '#111', padding: 4, borderRadius: 10, border: '1px solid #2E2E2E' }}>
                        <button
                            onClick={() => setActiveLang('japanese')}
                            style={{ flex: 1, padding: '8px', borderRadius: 8, background: activeLang === 'japanese' ? '#2E2E2E' : 'transparent', color: activeLang === 'japanese' ? 'white' : 'var(--text-tertiary)', border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                        >
                            Tiếng Nhật
                        </button>
                        <button
                            onClick={() => setActiveLang('english')}
                            style={{ flex: 1, padding: '8px', borderRadius: 8, background: activeLang === 'english' ? '#2E2E2E' : 'transparent', color: activeLang === 'english' ? 'white' : 'var(--text-tertiary)', border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                        >
                            Tiếng Anh
                        </button>
                    </div>

                    {/* Category Selection */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {categories.map(cat => (
                            <button
                                key={cat.id}
                                onClick={() => setActiveCategory(cat.id)}
                                style={{
                                    padding: '6px 12px', borderRadius: 20, fontSize: 12, fontWeight: 500, cursor: 'pointer',
                                    background: activeCategory === cat.id ? (activeLang === 'japanese' ? '#6366F1' : '#10B981') : '#111',
                                    border: `1px solid ${activeCategory === cat.id ? 'transparent' : '#2E2E2E'}`,
                                    color: activeCategory === cat.id ? 'white' : 'var(--text-secondary)'
                                }}
                            >
                                {cat.label}
                            </button>
                        ))}
                    </div>

                    {/* List Selection */}
                    <div>
                        <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-tertiary)', marginBottom: 12, display: 'block' }}>CHỌN DANH SÁCH ĐÍCH</label>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            <button
                                onClick={() => setSelectedListId(undefined)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 8, border: 'none', cursor: 'pointer',
                                    background: !selectedListId ? 'rgba(255,255,255,0.05)' : 'transparent',
                                    color: !selectedListId ? 'white' : 'var(--text-secondary)', width: '100%', textAlign: 'left'
                                }}
                            >
                                <Inbox size={16} />
                                <span style={{ flex: 1, fontSize: 13 }}>Hộp thư đến (Inbox)</span>
                                {!selectedListId && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#6366F1' }} />}
                            </button>

                            {filteredLists.map(list => (
                                <button
                                    key={list.id}
                                    onClick={() => setSelectedListId(list.id)}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 8, border: 'none', cursor: 'pointer',
                                        background: selectedListId === list.id ? 'rgba(255,255,255,0.05)' : 'transparent',
                                        color: selectedListId === list.id ? 'white' : 'var(--text-secondary)', width: '100%', textAlign: 'left'
                                    }}
                                >
                                    <span style={{ fontSize: 16 }}>{list.emoji || '📁'}</span>
                                    <span style={{ flex: 1, fontSize: 13 }}>{list.name}</span>
                                    {selectedListId === list.id && <div style={{ width: 6, height: 6, borderRadius: '50%', background: list.color || '#6366F1' }} />}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div style={{ marginTop: 32, display: 'flex', gap: 12 }}>
                    <button onClick={onClose} style={{ flex: 1, padding: '10px', borderRadius: 10, background: 'transparent', border: '1px solid #2E2E2E', color: 'white', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>Hủy</button>
                    <button
                        onClick={handleDone}
                        style={{ flex: 1.5, padding: '10px', borderRadius: 10, background: (activeLang === 'japanese' ? '#6366F1' : '#10B981'), color: 'white', fontSize: 14, fontWeight: 700, cursor: 'pointer', border: 'none' }}
                    >
                        Chuyển đến
                    </button>
                </div>
            </div>
        </div>
    );
}
