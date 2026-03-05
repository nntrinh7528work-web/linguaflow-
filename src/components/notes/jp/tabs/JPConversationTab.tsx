'use client';

import { useState, useEffect } from 'react';
import { JPConversationCard } from '../cards/JPConversationCard';
import { EmptyState } from '../../shared/EmptyState';
import { JPConversationExtracted } from '../../ImageScanner/types';
import { Plus } from 'lucide-react';

interface Props {
    searchQuery: string;
    onEdit: (item: any) => void;
    onDelete: (item: any) => void;
    onCopy: (item: any) => void;
    onMove: (item: any) => void;
    onAdd: () => void;
}

export function JPConversationTab({ searchQuery, onEdit, onDelete, onCopy, onMove, onAdd }: Props) {
    const [items, setItems] = useState<JPConversationExtracted[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadItems = () => {
            try {
                const stored = localStorage.getItem('notes_jp_conversation');
                if (stored) {
                    setItems(JSON.parse(stored));
                }
            } catch (e) {
                console.error('Failed to load JP Conversation', e);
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
            item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.scenario_vi.toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    if (loading) return <div className="skeleton" style={{ height: 200, width: '100%' }} />;

    if (items.length === 0) {
        return (
            <EmptyState
                title="Chưa có mẫu hội thoại tiếng Nhật"
                description="Ghi lại các đoạn hội thoại thực tế hoặc AI tạo ra để cải thiện kỹ năng giao tiếp."
                actionText="Thêm hội thoại mới"
                onAction={onAdd}
            />
        );
    }

    if (filteredItems.length === 0 && searchQuery) {
        return (
            <EmptyState title="Không tìm thấy kết quả" description={`Không có hội thoại nào khớp với "${searchQuery}"`} />
        );
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                    onClick={onAdd}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 10, background: '#6366F1', color: 'white', border: 'none', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
                >
                    <Plus size={16} /> Thêm hội thoại
                </button>
            </div>
            {filteredItems.map((item, idx) => (
                <JPConversationCard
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
