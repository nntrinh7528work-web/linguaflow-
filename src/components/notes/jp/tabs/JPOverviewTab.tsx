'use client';

import { JPVocabularyTab } from './JPVocabularyTab';
import { JPKanjiTab } from './JPKanjiTab';

interface Props {
    searchQuery: string;
    onEdit: (item: any) => void;
    onDelete: (item: any) => void;
    onCopy: (item: any) => void;
    onMove: (item: any) => void;
    onAdd: (type?: any) => void;
}

export function JPOverviewTab({ searchQuery, onEdit, onDelete, onCopy, onMove, onAdd }: Props) {
    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 32, height: '100%', alignItems: 'flex-start' }}>
            {/* Cột Từ vựng */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    <span style={{ fontSize: 20 }}>📖</span>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Từ vựng mới</h3>
                </div>
                <div style={{ maxHeight: 'calc(100vh - 350px)', overflowY: 'auto', paddingRight: 8 }}>
                    <JPVocabularyTab
                        searchQuery={searchQuery}
                        onEdit={onEdit}
                        onDelete={onDelete}
                        onCopy={onCopy}
                        onMove={onMove}
                        onAdd={() => onAdd('jp_vocabulary')}
                    />
                </div>
            </div>

            {/* Cột Hán tự */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    <span style={{ fontSize: 20 }}>🉐</span>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Hán tự (Kanji)</h3>
                </div>
                <div style={{ maxHeight: 'calc(100vh - 350px)', overflowY: 'auto', paddingRight: 8 }}>
                    <JPKanjiTab
                        searchQuery={searchQuery}
                        onEdit={onEdit}
                        onDelete={onDelete}
                        onCopy={onCopy}
                        onMove={onMove}
                        onAdd={() => onAdd('jp_kanji')}
                    />
                </div>
            </div>
        </div>
    );
}
