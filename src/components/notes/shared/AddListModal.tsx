'use client';

import { useState } from 'react';
import { X, Check } from 'lucide-react';
import { NoteList } from '../ImageScanner/types';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    language: 'japanese' | 'english';
    onCreated: (newList: NoteList) => void;
}

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#8B5CF6'];
const EMOJIS = ['📚', '✍️', '💼', '✈️', '🏠', '🥘', '🏀', '🎭', '💡', '🔥'];

export function AddListModal({ isOpen, onClose, language, onCreated }: Props) {
    const [name, setName] = useState('');
    const [selectedColor, setSelectedColor] = useState(COLORS[0]);
    const [selectedEmoji, setSelectedEmoji] = useState(EMOJIS[0]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;

        const newList: NoteList = {
            id: `list-${Date.now()}`,
            name: name.trim(),
            language,
            color: selectedColor,
            emoji: selectedEmoji,
            created_at: new Date().toISOString(),
        };

        onCreated(newList);
        setName('');
        onClose();
    };

    return (
        <div className="modal-overlay" style={{ zIndex: 1100, position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div
                className="modal-content"
                style={{ background: 'var(--bg-secondary)', width: '90%', maxWidth: 450, borderRadius: 20, padding: 24, boxShadow: '0 20px 40px rgba(0,0,0,0.4)', border: '1px solid var(--border-primary)' }}
                onClick={e => e.stopPropagation()}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Tạo danh sách {language === 'japanese' ? 'Tiếng Nhật' : 'Tiếng Anh'}</h3>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}>
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: 20 }}>
                        <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>Tên danh sách</label>
                        <input
                            autoFocus
                            className="search-input"
                            style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: '1px solid var(--border-primary)', background: 'var(--bg-tertiary)', outline: 'none' }}
                            placeholder="VD: Từ vựng Du lịch, Kanji N3..."
                            value={name}
                            onChange={e => setName(e.target.value)}
                        />
                    </div>

                    <div style={{ marginBottom: 20 }}>
                        <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>Biểu tượng & Màu sắc</label>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
                            {EMOJIS.map(emoji => (
                                <button
                                    key={emoji}
                                    type="button"
                                    onClick={() => setSelectedEmoji(emoji)}
                                    style={{ fontSize: 20, width: 40, height: 40, borderRadius: 10, border: selectedEmoji === emoji ? '2px solid #6366F1' : '1px solid var(--border-primary)', background: 'var(--bg-tertiary)', cursor: 'pointer' }}
                                >
                                    {emoji}
                                </button>
                            ))}
                        </div>
                        <div style={{ display: 'flex', gap: 10 }}>
                            {COLORS.map(color => (
                                <button
                                    key={color}
                                    type="button"
                                    onClick={() => setSelectedColor(color)}
                                    style={{ width: 24, height: 24, borderRadius: '50%', background: color, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                >
                                    {selectedColor === color && <Check size={14} color="white" />}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: 12, marginTop: 32 }}>
                        <button type="button" onClick={onClose} className="btn btn-secondary" style={{ flex: 1, padding: '12px', borderRadius: 12 }}>Hủy</button>
                        <button type="submit" disabled={!name.trim()} className="btn btn-primary" style={{ flex: 2, padding: '12px', borderRadius: 12, background: 'linear-gradient(135deg, #6366F1, #10B981)', border: 'none', color: 'white', fontWeight: 700 }}>
                            Tạo danh sách
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
