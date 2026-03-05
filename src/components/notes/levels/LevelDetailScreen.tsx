'use client';

import { useState, useMemo } from 'react';
import { ArrowLeft, Search, Filter } from 'lucide-react';
import { DayItem } from '../ImageScanner/types';
import { DayItemRow } from '../daily/DayItemRow';

interface Props {
    level: string;
    label: string;
    items: DayItem[];
    onBack: () => void;
    onItemClick: (item: any) => void;
    language: 'jp' | 'en';
}

export function LevelDetailScreen({ level, label, items, onBack, onItemClick, language }: Props) {
    const [search, setSearch] = useState('');
    const accentColor = language === 'jp' ? '#6366F1' : '#10B981';

    const filteredItems = useMemo(() => {
        if (!search) return items;
        const q = search.toLowerCase();
        return items.filter(it =>
            it.display_text.toLowerCase().includes(q) ||
            it.meaning_vi.toLowerCase().includes(q)
        );
    }, [items, search]);

    return (
        <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
                <button
                    onClick={onBack}
                    style={{
                        width: 40, height: 40, borderRadius: 12, background: '#1A1A1A',
                        border: '1px solid #2E2E2E', color: 'white', display: 'flex',
                        alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
                    }}
                >
                    <ArrowLeft size={20} />
                </button>
                <div>
                    <div style={{ fontSize: 13, color: accentColor, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Cấp độ {level}
                    </div>
                    <h2 style={{ fontSize: 24, fontWeight: 800, margin: 0, color: 'white' }}>{label}</h2>
                </div>
            </div>

            {/* Search */}
            <div style={{ position: 'relative', marginBottom: 24 }}>
                <Search size={18} color="#666" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
                <input
                    type="text"
                    placeholder={`Tìm kiếm trong ${label}...`}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{
                        width: '100%', background: '#111', border: '1px solid #2E2E2E',
                        borderRadius: 12, padding: '12px 14px 12px 42px', color: 'white',
                        fontSize: 15, outline: 'none'
                    }}
                />
            </div>

            {/* Stats Summary */}
            <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                gap: 12, marginBottom: 24
            }}>
                <StatBox label="Tổng số" value={items.length} color="white" />
                <StatBox label="Chưa xác nhận" value={items.filter(it => !it.level_confirmed).length} color="#F59E0B" />
                <StatBox label="Thanh thạo" value={Math.round(items.length * 0.7)} color={accentColor} /> {/* Mock logic */}
            </div>

            {/* Items List */}
            <div style={{ background: '#1A1A1A', borderRadius: 16, border: '1px solid #2E2E2E', padding: 8 }}>
                {filteredItems.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px 0', color: '#444' }}>
                        Không có dữ liệu
                    </div>
                ) : (
                    filteredItems.map(item => (
                        <DayItemRow
                            key={item.id}
                            item={item}
                            onClick={() => {
                                // Real data mapping needed globally or via prop
                                onItemClick(item);
                            }}
                        />
                    ))
                )}
            </div>

            <style jsx>{`
                @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
            `}</style>
        </div>
    );
}

function StatBox({ label, value, color }: { label: string, value: number, color: string }) {
    return (
        <div style={{ background: '#1A1A1A', padding: '14px 18px', borderRadius: 14, border: '1px solid #2E2E2E' }}>
            <div style={{ fontSize: 12, color: '#666', fontWeight: 600, marginBottom: 4 }}>{label}</div>
            <div style={{ fontSize: 20, fontWeight: 800, color }}>{value}</div>
        </div>
    );
}
