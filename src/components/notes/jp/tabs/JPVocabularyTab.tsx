'use client';

import { useState, useEffect } from 'react';
import { JPVocabCard } from '../cards/JPVocabularyCard';
import { EmptyState } from '../../shared/EmptyState';
import { JPVocabExtracted } from '../../ImageScanner/types';
import { Plus } from 'lucide-react';

interface Props {
    searchQuery: string;
    onEdit: (item: any) => void;
    onDelete: (item: any) => void;
    onCopy: (item: any) => void;
    onMove: (item: any) => void;
    onAdd: () => void;
}

export function JPVocabularyTab({ searchQuery, onEdit, onDelete, onCopy, onMove, onAdd }: Props) {
    const [items, setItems] = useState<JPVocabExtracted[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Load from localStorage for now
        const loadItems = () => {
            try {
                const stored = localStorage.getItem('notes_jp_vocabulary');
                if (stored) {
                    setItems(JSON.parse(stored));
                }
            } catch (e) {
                console.error('Failed to load JP Vocabulary', e);
            } finally {
                setLoading(false);
            }
        };

        loadItems();

        // Listen for storage changes (for same-window updates)
        const handleStorage = () => loadItems();
        window.addEventListener('storage_updated', handleStorage);
        return () => window.removeEventListener('storage_updated', handleStorage);
    }, []);

    const filteredItems = items.filter(item =>
        (!item.list_id) && (
            item.word.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.meaning_vi.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.reading_hiragana.toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    if (loading) return <div className="skeleton" style={{ height: 200, width: '100%' }} />;

    if (items.length === 0) {
        return (
            <EmptyState
                title="Chưa có từ vựng tiếng Nhật"
                description="Sử dụng tính năng 📷 Scan hoặc thêm thủ công để bắt đầu xây dựng kho từ vựng của bạn."
                actionText="Thêm từ vựng mới"
                onAction={onAdd}
            />
        );
    }

    if (filteredItems.length === 0 && searchQuery) {
        return (
            <EmptyState
                title="Không tìm thấy kết quả"
                description={`Không có từ vựng nào khớp với "${searchQuery}"`}
            />
        );
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                    onClick={onAdd}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 10, background: '#6366F1', color: 'white', border: 'none', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
                >
                    <Plus size={16} /> Thêm từ vựng
                </button>
            </div>
            {filteredItems.map((item, idx) => (
                <JPVocabCard
                    key={item.id || idx}
                    data={item}
                    onEdit={() => onEdit(item)}
                    onDelete={() => onDelete(item)}
                    onCopy={() => onCopy(item)}
                    onMove={() => onMove(item)}
                />
            ))}
        </div>
    );
}
