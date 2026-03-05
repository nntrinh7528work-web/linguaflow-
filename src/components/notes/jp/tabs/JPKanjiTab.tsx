'use client';

import { useState, useEffect } from 'react';
import { JPKanjiCard } from '../cards/JPKanjiCard';
import { EmptyState } from '../../shared/EmptyState';
import { KanjiInfo } from '../../ImageScanner/types';
import { Plus } from 'lucide-react';

interface Props {
    searchQuery: string;
    onEdit: (item: any) => void;
    onDelete: (item: any) => void;
    onCopy: (item: any) => void;
    onMove: (item: any) => void;
    onAdd: () => void;
}

export function JPKanjiTab({ searchQuery, onEdit, onDelete, onCopy, onMove, onAdd }: Props) {
    const [items, setItems] = useState<KanjiInfo[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadItems = () => {
            try {
                const stored = localStorage.getItem('notes_jp_kanji');
                if (stored) {
                    setItems(JSON.parse(stored));
                }
            } catch (e) {
                console.error('Failed to load JP Kanji', e);
            } finally {
                setLoading(false);
            }
        };

        loadItems();
        window.addEventListener('storage_updated', loadItems);
        return () => window.removeEventListener('storage_updated', loadItems);
    }, []);

    const filteredItems = items.filter(item =>
        (!item.list_id) && (
            item.kanji.includes(searchQuery) ||
            item.meaning_vi.toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    if (loading) return <div className="skeleton" style={{ height: 200, width: '100%' }} />;

    if (items.length === 0) {
        return (
            <EmptyState
                title="Chưa có chữ Hán nào"
                description="Ghi lại các chữ Kanji để luyện tập về âm đọc, bộ thủ và cách viết."
                actionText="Thêm Hán tự mới"
                onAction={onAdd}
            />
        );
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                    onClick={onAdd}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 10, background: '#F59E0B', color: 'white', border: 'none', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
                >
                    <Plus size={16} /> Thêm Hán tự
                </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: 16 }}>
                {filteredItems.map((item, idx) => (
                    <JPKanjiCard
                        key={item.id || idx}
                        data={item}
                        onEdit={() => onEdit(item)}
                        onDelete={() => onDelete(item)}
                        onCopy={() => onCopy(item)}
                        onMove={() => onMove(item)}
                    />
                ))}
            </div>
        </div>
    );
}
