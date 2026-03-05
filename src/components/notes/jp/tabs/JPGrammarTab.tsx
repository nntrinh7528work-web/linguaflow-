'use client';

import { useState, useEffect } from 'react';
import { JPGrammarCard } from '../cards/JPGrammarCard';
import { EmptyState } from '../../shared/EmptyState';
import { JPGrammarExtracted } from '../../ImageScanner/types';
import { Plus } from 'lucide-react';

interface Props {
    searchQuery: string;
    onEdit: (item: any) => void;
    onDelete: (item: any) => void;
    onCopy: (item: any) => void;
    onMove: (item: any) => void;
    onAdd: () => void;
}

export function JPGrammarTab({ searchQuery, onEdit, onDelete, onCopy, onMove, onAdd }: Props) {
    const [items, setItems] = useState<JPGrammarExtracted[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadItems = () => {
            try {
                const stored = localStorage.getItem('notes_jp_grammar');
                if (stored) {
                    setItems(JSON.parse(stored));
                }
            } catch (e) {
                console.error('Failed to load JP Grammar', e);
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
            item.pattern.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.explanation_vi.toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    if (loading) return <div className="skeleton" style={{ height: 200, width: '100%' }} />;

    if (items.length === 0) {
        return (
            <EmptyState
                title="Chưa có ngữ pháp tiếng Nhật"
                description="Lưu lại các cấu trúc ngữ pháp bạn học được để ôn tập sau này."
                actionText="Thêm ngữ pháp mới"
                onAction={onAdd}
            />
        );
    }

    if (filteredItems.length === 0 && searchQuery) {
        return (
            <EmptyState title="Không tìm thấy kết quả" description={`Không có ngữ pháp nào khớp với "${searchQuery}"`} />
        );
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                    onClick={onAdd}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 10, background: '#6366F1', color: 'white', border: 'none', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
                >
                    <Plus size={16} /> Thêm ngữ pháp
                </button>
            </div>
            {filteredItems.map((item, idx) => (
                <JPGrammarCard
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
