'use client';

import { DayItem, JLPTLevel, CEFRLevel } from '../ImageScanner/types';

interface Props {
    item: DayItem;
    onClick: () => void;
}

export function DayItemRow({ item, onClick }: Props) {
    const isJP = item.language === 'jp';
    const accentColor = isJP ? '#6366F1' : '#10B981';

    return (
        <div
            onClick={onClick}
            style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '8px 12px', borderRadius: 8, cursor: 'pointer',
                transition: 'background 0.2s', gap: 16
            }}
            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
                <span style={{
                    fontSize: 15, fontWeight: 600, color: 'white',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                }}>
                    {item.display_text}
                </span>
                <span style={{
                    fontSize: 10, padding: '1px 6px', borderRadius: 4,
                    background: item.level_confirmed ? accentColor : 'transparent',
                    border: `1px solid ${accentColor}`, color: item.level_confirmed ? 'white' : accentColor,
                    fontWeight: 800, whiteSpace: 'nowrap'
                }}>
                    {item.level !== 'none' ? item.level : '?'}
                    {!item.level_confirmed && ' ?'}
                </span>
            </div>
            <span style={{
                fontSize: 13, color: '#888', textAlign: 'right',
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '50%'
            }}>
                {item.meaning_vi}
            </span>
        </div>
    );
}
