'use client';

import { Trash2, Plus } from 'lucide-react';

export interface SentenceJP {
    jp: string;
    romaji: string;
    vi: string;
}

export interface SentenceEN {
    en: string;
    vi: string;
}

interface Props {
    mode: 'jp' | 'en';
    sentences: any[];
    onChange: (sentences: any[]) => void;
}

export function ExampleSentenceInput({ mode, sentences, onChange }: Props) {
    const addSentence = () => {
        if (mode === 'jp') {
            onChange([...sentences, { jp: '', romaji: '', vi: '' }]);
        } else {
            onChange([...sentences, { en: '', vi: '' }]);
        }
    };

    const removeSentence = (index: number) => {
        onChange(sentences.filter((_, i) => i !== index));
    };

    const updateSentence = (index: number, field: string, value: string) => {
        const updated = [...sentences];
        updated[index] = { ...updated[index], [field]: value };
        onChange(updated);
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>
                    📝 CÂU VÍ DỤ
                </h3>
                <button
                    onClick={(e) => { e.preventDefault(); addSentence(); }}
                    style={{ fontSize: 12, background: 'none', border: 'none', color: '#6366F1', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                >
                    <Plus size={14} /> Thêm câu ví dụ
                </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {sentences.map((sent, idx) => (
                    <div
                        key={idx}
                        style={{
                            padding: 12,
                            background: '#111',
                            borderRadius: 10,
                            border: '1px solid #2E2E2E',
                            position: 'relative'
                        }}
                    >
                        <button
                            onClick={(e) => { e.preventDefault(); removeSentence(idx); }}
                            style={{ position: 'absolute', top: 8, right: 8, background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer' }}
                        >
                            <Trash2 size={14} />
                        </button>

                        {mode === 'jp' ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                <div>
                                    <label style={{ fontSize: 10, color: 'var(--text-tertiary)', marginBottom: 4, display: 'block' }}>Tiếng Nhật</label>
                                    <input
                                        value={sent.jp}
                                        onChange={(e) => updateSentence(idx, 'jp', e.target.value)}
                                        placeholder="VD: 毎日ご飯を食べる。"
                                        style={{ width: '100%', background: 'transparent', border: 'none', color: 'white', fontSize: 13, outline: 'none' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ fontSize: 10, color: 'var(--text-tertiary)', marginBottom: 4, display: 'block' }}>Romaji</label>
                                    <input
                                        value={sent.romaji}
                                        onChange={(e) => updateSentence(idx, 'romaji', e.target.value)}
                                        placeholder="VD: Mainichi gohan wo taberu."
                                        style={{ width: '100%', background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: 12, outline: 'none' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ fontSize: 10, color: 'var(--text-tertiary)', marginBottom: 4, display: 'block' }}>Giải nghĩa</label>
                                    <input
                                        value={sent.vi}
                                        onChange={(e) => updateSentence(idx, 'vi', e.target.value)}
                                        placeholder="VD: Tôi ăn cơm mỗi ngày."
                                        style={{ width: '100%', background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: 13, outline: 'none' }}
                                    />
                                </div>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                <div>
                                    <label style={{ fontSize: 10, color: 'var(--text-tertiary)', marginBottom: 4, display: 'block' }}>English</label>
                                    <input
                                        value={sent.en}
                                        onChange={(e) => updateSentence(idx, 'en', e.target.value)}
                                        placeholder="VD: She persevered through every obstacle."
                                        style={{ width: '100%', background: 'transparent', border: 'none', color: 'white', fontSize: 13, outline: 'none' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ fontSize: 10, color: 'var(--text-tertiary)', marginBottom: 4, display: 'block' }}>Giải nghĩa</label>
                                    <input
                                        value={sent.vi}
                                        onChange={(e) => updateSentence(idx, 'vi', e.target.value)}
                                        placeholder="VD: Cô ấy kiên trì vượt qua mọi trở ngại."
                                        style={{ width: '100%', background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: 13, outline: 'none' }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                ))}

                {sentences.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '12px', border: '1px dashed #2E2E2E', borderRadius: 10, color: 'var(--text-tertiary)', fontSize: 12 }}>
                        Chưa có câu ví dụ nào. Nhấn nút để thêm.
                    </div>
                )}
            </div>
        </div>
    );
}
