'use client';

import { useState, useEffect } from 'react';
import { ENVocabCard } from '../cards/ENVocabularyCard';
import { EmptyState } from '../../shared/EmptyState';
import { ENVocabExtracted } from '../../ImageScanner/types';
import { Plus } from 'lucide-react';

interface Props {
    searchQuery: string;
    onEdit: (item: any) => void;
    onDelete: (item: any) => void;
    onCopy: (item: any) => void;
    onMove: (item: any) => void;
    onAdd: () => void;
}

export function ENVocabularyTab({ searchQuery, onEdit, onDelete, onCopy, onMove, onAdd }: Props) {
    const [items, setItems] = useState<ENVocabExtracted[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadItems = () => {
            try {
                const stored = localStorage.getItem('notes_en_vocabulary');
                if (stored) {
                    setItems(JSON.parse(stored));
                }
            } catch (e) {
                console.error('Failed to load EN Vocabulary', e);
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
            item.word.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.meaning_vi.toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    if (loading) return <div className="skeleton" style={{ height: 200, width: '100%' }} />;

    if (items.length === 0) {
        return (
            <EmptyState
                title="No English Vocabulary"
                description="Start scanning English materials or add manually to build your word bank!"
                actionText="Add New Vocabulary"
                onAction={onAdd}
            />
        );
    }

    if (filteredItems.length === 0 && searchQuery) {
        return (
            <EmptyState title="No results" description={`No words matched "${searchQuery}"`} />
        );
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                    onClick={onAdd}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 10, background: '#10B981', color: 'white', border: 'none', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
                >
                    <Plus size={16} /> Add Vocabulary
                </button>
            </div>
            {filteredItems.map((item, idx) => (
                <ENVocabCard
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
