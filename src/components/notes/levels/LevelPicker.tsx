'use client';

import { JLPTLevel, CEFRLevel } from '../ImageScanner/types';

interface Props {
    mode: 'jlpt' | 'cefr';
    currentLevel: JLPTLevel | CEFRLevel;
    onSelect: (level: JLPTLevel | CEFRLevel) => void;
    aiReason?: string;
    aiConfidence?: number;
}

export function LevelPicker({ mode, currentLevel, onSelect, aiReason, aiConfidence }: Props) {
    const levels = mode === 'jlpt'
        ? (['N5', 'N4', 'N3', 'N2', 'N1', 'none'] as JLPTLevel[])
        : (['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'none'] as CEFRLevel[]);

    const accentColor = mode === 'jlpt' ? '#6366F1' : '#10B981';

    return (
        <div style={{ padding: 16, background: '#161616', borderRadius: 12, border: '1px solid #2E2E2E' }}>
            <h4 style={{ margin: '0 0 12px 0', fontSize: 12, color: '#888', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>
                Chọn cấp độ {mode === 'jlpt' ? 'JLPT' : 'CEFR'}
            </h4>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                {levels.map(lvl => {
                    const isActive = currentLevel === lvl;
                    return (
                        <button
                            key={lvl}
                            type="button"
                            onClick={() => onSelect(lvl)}
                            style={{
                                padding: '8px 0', width: lvl === 'none' ? 100 : 54, borderRadius: 8, border: 'none',
                                background: isActive ? accentColor : '#222',
                                color: isActive ? 'white' : '#AAA',
                                fontSize: 14, fontWeight: 700, cursor: 'pointer',
                                transition: 'all 0.2s',
                                boxShadow: isActive ? `0 4px 12px ${accentColor}40` : 'none'
                            }}
                        >
                            {lvl === 'none' ? (mode === 'jlpt' ? 'Không rõ' : 'Unspecified') : lvl}
                        </button>
                    );
                })}
            </div>

            {(aiReason || aiConfidence !== undefined) && (
                <div style={{ padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: 10, border: '1px solid rgba(255,255,255,0.05)' }}>
                    {aiReason && (
                        <p style={{ margin: '0 0 8px 0', fontSize: 12, color: '#9B9B9B', lineHeight: 1.5 }}>
                            <strong style={{ color: '#CCC' }}>Lý do AI:</strong> "{aiReason}"
                        </p>
                    )}
                    {aiConfidence !== undefined && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span style={{ fontSize: 11, color: '#666', whiteSpace: 'nowrap' }}>Độ tin cậy:</span>
                            <div style={{ flex: 1, height: 4, background: '#222', borderRadius: 2 }}>
                                <div style={{
                                    height: '100%', borderRadius: 2, background: aiConfidence > 0.8 ? '#10B981' : (aiConfidence > 0.5 ? '#F59E0B' : '#EF4444'),
                                    width: `${aiConfidence * 100}%`,
                                    transition: 'width 0.5s ease-out'
                                }} />
                            </div>
                            <span style={{ fontSize: 11, fontWeight: 700, color: aiConfidence > 0.8 ? '#10B981' : '#888' }}>
                                {Math.round(aiConfidence * 100)}%
                            </span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
