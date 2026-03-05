'use client';

import { useState, useEffect } from 'react';
import { Check, Edit2, X, Bot } from 'lucide-react';
import { JLPTLevel, CEFRLevel } from '../ImageScanner/types';

interface Props {
    isVisible: boolean;
    onClose: () => void;
    onConfirm: (level: JLPTLevel | CEFRLevel) => void;
    onEdit: () => void;
    itemText: string;
    suggestedLevel: JLPTLevel | CEFRLevel;
    reason: string;
    language: 'japanese' | 'english';
}

export function LevelConfirmToast({
    isVisible, onClose, onConfirm, onEdit,
    itemText, suggestedLevel, reason, language
}: Props) {
    const [timeLeft, setTimeLeft] = useState(10);

    useEffect(() => {
        if (!isVisible) return;

        setTimeLeft(10);
        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    onClose();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [isVisible, onClose]);

    if (!isVisible) return null;

    const accentColor = language === 'japanese' ? '#6366F1' : '#10B981';

    return (
        <div style={{
            position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
            width: '90%', maxWidth: 450, zIndex: 1100,
            animation: 'slideUp 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
        }}>
            <div style={{
                background: '#1A1A1A', border: `1px solid ${accentColor}`, borderRadius: 16,
                padding: '16px 20px', boxShadow: '0 12px 40px rgba(0,0,0,0.6)',
                display: 'flex', flexDirection: 'column', gap: 12, position: 'relative',
                overflow: 'hidden'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                            width: 32, height: 32, borderRadius: '50%', background: `${accentColor}20`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                            <Bot size={18} color={accentColor} />
                        </div>
                        <span style={{ fontSize: 13, fontWeight: 700, color: 'white' }}>
                            AI gợi ý: <span style={{ color: accentColor }}>{itemText}</span> →
                            <span style={{ marginLeft: 6, padding: '2px 8px', borderRadius: 6, background: accentColor, color: 'white', fontSize: 11 }}>
                                {suggestedLevel}
                            </span>
                        </span>
                    </div>
                    <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: '#666', cursor: 'pointer' }}>
                        <X size={16} />
                    </button>
                </div>

                <p style={{ fontSize: 12, color: '#AAA', margin: 0, fontStyle: 'italic', lineHeight: 1.4 }}>"{reason}"</p>

                <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                    <button
                        onClick={() => {
                            onConfirm(suggestedLevel);
                            onClose();
                        }}
                        style={{
                            flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                            padding: '10px 12px', borderRadius: 10, background: accentColor, color: 'white',
                            border: 'none', fontSize: 13, fontWeight: 700, cursor: 'pointer',
                            transition: 'all 0.2s'
                        }}
                    >
                        <Check size={14} strokeWidth={3} /> Xác nhận {suggestedLevel}
                    </button>
                    <button
                        onClick={onEdit}
                        style={{
                            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                            padding: '10px 12px', borderRadius: 10, background: '#222', color: 'white',
                            border: '1px solid #333', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                            transition: 'all 0.2s'
                        }}
                    >
                        <Edit2 size={14} /> Đổi
                    </button>
                </div>

                {/* Progress bar for timer */}
                <div style={{
                    position: 'absolute', bottom: 0, left: 0, right: 0, height: 3,
                    background: 'rgba(255,255,255,0.05)', overflow: 'hidden'
                }}>
                    <div style={{
                        height: '100%', background: accentColor, width: `${(timeLeft / 10) * 100}%`,
                        transition: 'width 1s linear'
                    }} />
                </div>
            </div>

            <style jsx>{`
                @keyframes slideUp {
                    from { transform: translate(-50%, 100%); opacity: 0; }
                    to { transform: translate(-50%, 0); opacity: 1; }
                }
            `}</style>
        </div>
    );
}
