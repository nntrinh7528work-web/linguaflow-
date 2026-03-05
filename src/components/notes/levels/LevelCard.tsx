'use client';

import { LevelStats } from '../ImageScanner/types';
import { ChevronRight } from 'lucide-react';

interface Props {
    stats: LevelStats;
    onClick: () => void;
    color: string;
}

export function LevelCard({ stats, onClick, color }: Props) {
    const isComplete = stats.total >= stats.target;
    const progress = Math.min(100, Math.round((stats.total / (stats.target || 1)) * 100));

    return (
        <div
            onClick={onClick}
            style={{
                padding: 18, background: '#1A1A1A', borderRadius: 16, border: '1px solid #2E2E2E',
                cursor: 'pointer', transition: 'all 0.2s', position: 'relative', overflow: 'hidden'
            }}
            onMouseOver={(e) => { e.currentTarget.style.borderColor = color; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseOut={(e) => { e.currentTarget.style.borderColor = '#2E2E2E'; e.currentTarget.style.transform = 'translateY(0)'; }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                <div>
                    <h4 style={{ margin: '0 0 2px 0', fontSize: 16, fontWeight: 700, color: 'white' }}>{stats.label}</h4>
                    <div style={{ fontSize: 11, color: '#666', fontWeight: 600, textTransform: 'uppercase' }}>
                        {stats.breakdown.vocabulary > 0 && `vựng ×${stats.breakdown.vocabulary} `}
                        {stats.breakdown.kanji && stats.breakdown.kanji > 0 && `· hán ×${stats.breakdown.kanji} `}
                        {stats.breakdown.grammar > 0 && `· pháp ×${stats.breakdown.grammar} `}
                    </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 18, fontWeight: 800, color: isComplete ? '#F59E0B' : 'white' }}>{stats.total}</div>
                    <div style={{ fontSize: 10, color: '#444', fontWeight: 700 }}>MỤC</div>
                </div>
            </div>

            <div style={{ height: 6, background: '#111', borderRadius: 3, position: 'relative', overflow: 'hidden', marginBottom: 14 }}>
                <div style={{
                    height: '100%', width: `${progress}%`,
                    background: isComplete ? '#F59E0B' : color, borderRadius: 3,
                    transition: 'width 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)',
                    boxShadow: isComplete ? '0 0 10px rgba(245, 158, 11, 0.4)' : 'none'
                }} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#555' }}>
                    Mục tiêu: <span style={{ color: '#888' }}>{stats.target}</span>
                </div>
                <div style={{
                    fontSize: 12, fontWeight: 700,
                    color: isComplete ? '#F59E0B' : (progress > 0 ? '#AAA' : '#444'),
                    display: 'flex', alignItems: 'center', gap: 4
                }}>
                    {isComplete ? '🎉 Hoàn thành!' : `${progress}%`}
                    <ChevronRight size={14} />
                </div>
            </div>
        </div>
    );
}
