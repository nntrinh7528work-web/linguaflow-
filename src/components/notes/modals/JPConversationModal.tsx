'use client';

import { useState, useCallback, useEffect } from 'react';
import { X, Save, Plus, Trash2 } from 'lucide-react';
import { AIFillButton, AIStatus } from '../shared/AIFillButton';
import { TagInput } from '../shared/TagInput';

interface DialogueLine {
    speaker: string;
    jp: string;
    romaji: string;
    vi: string;
}

interface KeyVocab {
    word: string;
    meaning_vi: string;
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: any) => void;
    initialData?: any;
}

export function JPConversationModal({ isOpen, onClose, onSave, initialData }: Props) {
    const [title, setTitle] = useState(initialData?.title || '');
    const [context, setContext] = useState(initialData?.scenario_vi || '');
    const [difficulty, setDifficulty] = useState<'beginner' | 'intermediate' | 'advanced'>(initialData?.difficulty || 'beginner');
    const [jlpt, setJlpt] = useState(initialData?.jlpt_level || 'N5');
    const [dialogue, setDialogue] = useState<DialogueLine[]>(initialData?.dialogue || []);
    const [keyVocab, setKeyVocab] = useState<KeyVocab[]>(initialData?.key_vocabulary || []);
    const [tags, setTags] = useState<string[]>(initialData?.tags || []);

    const [aiStatus, setAiStatus] = useState<AIStatus>('idle');

    useEffect(() => {
        if (isOpen && !initialData) {
            setTitle('');
            setContext('');
            setDifficulty('beginner');
            setJlpt('N5');
            setDialogue([
                { speaker: 'A', jp: '', romaji: '', vi: '' },
                { speaker: 'B', jp: '', romaji: '', vi: '' }
            ]);
            setKeyVocab([]);
            setTags([]);
            setAiStatus('idle');
        }
    }, [isOpen, initialData]);

    const handleAutoFill = async () => {
        if (!title.trim()) return;
        setAiStatus('loading');

        try {
            const res = await fetch('/api/ai/auto-fill', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: 'jp_conversation',
                    title,
                    context,
                    difficulty,
                    jlpt_level: jlpt
                }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error);

            const result = data.result;
            if (result.dialogue) setDialogue(result.dialogue);
            if (result.key_vocabulary) setKeyVocab(result.key_vocabulary);

            setAiStatus('success');
            setTimeout(() => setAiStatus('idle'), 2000);
        } catch (err) {
            setAiStatus('error');
        }
    };

    const addLine = () => setDialogue([...dialogue, { speaker: 'A', jp: '', romaji: '', vi: '' }]);
    const updateLine = (idx: number, field: keyof DialogueLine, val: string) => {
        const next = [...dialogue];
        next[idx] = { ...next[idx], [field]: val };
        setDialogue(next);
    };

    const addVocab = () => setKeyVocab([...keyVocab, { word: '', meaning_vi: '' }]);
    const updateVocab = (idx: number, field: keyof KeyVocab, val: string) => {
        const next = [...keyVocab];
        next[idx] = { ...next[idx], [field]: val };
        setKeyVocab(next);
    };

    const save = () => {
        if (!title || dialogue.length < 2) return;
        onSave({
            title,
            scenario_vi: context,
            difficulty,
            jlpt_level: jlpt,
            dialogue,
            key_vocabulary: keyVocab,
            tags,
            assigned_category: 'jp_conversation'
        });
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1100 }}>
            <div
                className="modal-content animate-slide-up"
                onClick={(e) => e.stopPropagation()}
                style={{
                    width: '95%', maxWidth: 560, maxHeight: '90vh', overflowY: 'auto',
                    background: '#1A1A1A', border: '1px solid #2E2E2E', borderRadius: 16,
                    padding: 24
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                        {initialData ? 'Chỉnh sửa hội thoại' : '[JP] Thêm hội thoại mới'}
                    </h2>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}>
                        <X size={20} />
                    </button>
                </div>

                <div style={{ marginBottom: 24 }}>
                    <AIFillButton status={aiStatus} onClick={handleAutoFill} language="japanese" />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Tiêu đề *</label>
                        <input
                            autoFocus
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="VD: Tại nhà hàng"
                            style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '12px 16px', color: 'white', fontSize: 14, outline: 'none' }}
                        />
                    </div>

                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Bối cảnh / Tình huống</label>
                        <input
                            value={context}
                            onChange={(e) => setContext(e.target.value)}
                            placeholder="VD: Gọi món tại nhà hàng Nhật Bản"
                            style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '12px 16px', color: 'white', fontSize: 14, outline: 'none' }}
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                        <div>
                            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Độ khó</label>
                            <select
                                value={difficulty}
                                onChange={(e) => setDifficulty(e.target.value as any)}
                                style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '10px 14px', color: 'white', fontSize: 14, outline: 'none' }}
                            >
                                <option value="beginner">Sơ cấp</option>
                                <option value="intermediate">Trung cấp</option>
                                <option value="advanced">Nâng cao</option>
                            </select>
                        </div>
                        <div>
                            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Cấp JLPT</label>
                            <select
                                value={jlpt}
                                onChange={(e) => setJlpt(e.target.value)}
                                style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '10px 14px', color: 'white', fontSize: 14, outline: 'none' }}
                            >
                                <option value="N5">N5</option>
                                <option value="N4">N4</option>
                                <option value="N3">N3</option>
                                <option value="N2">N2</option>
                                <option value="N1">N1</option>
                                <option value="none">Không rõ</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <h3 style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 16 }}>
                            ── Các lượt thoại ──
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {dialogue.map((line, idx) => (
                                <div key={idx} style={{ padding: 12, background: '#111', borderRadius: 10, border: '1px solid #2E2E2E', position: 'relative' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <span style={{ fontSize: 12, fontWeight: 600 }}>Thoại {idx + 1}</span>
                                            <select
                                                value={line.speaker}
                                                onChange={(e) => updateLine(idx, 'speaker', e.target.value)}
                                                style={{ background: '#2E2E2E', border: 'none', color: 'white', fontSize: 11, borderRadius: 4, padding: '2px 4px' }}
                                            >
                                                <option value="A">Người A</option>
                                                <option value="B">Người B</option>
                                                <option value="C">Người C</option>
                                            </select>
                                        </div>
                                        <button onClick={() => setDialogue(dialogue.filter((_, i) => i !== idx))} style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer' }}>
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                        <input
                                            value={line.jp}
                                            onChange={(e) => updateLine(idx, 'jp', e.target.value)}
                                            placeholder="Tiếng Nhật"
                                            style={{ background: 'transparent', border: 'none', borderBottom: '1px solid #2E2E2E', color: 'white', fontSize: 13, padding: '4px 0', outline: 'none' }}
                                        />
                                        <input
                                            value={line.romaji}
                                            onChange={(e) => updateLine(idx, 'romaji', e.target.value)}
                                            placeholder="Romaji"
                                            style={{ background: 'transparent', border: 'none', borderBottom: '1px solid #2E2E2E', color: 'var(--text-tertiary)', fontSize: 12, padding: '4px 0', outline: 'none' }}
                                        />
                                        <input
                                            value={line.vi}
                                            onChange={(e) => updateLine(idx, 'vi', e.target.value)}
                                            placeholder="Tiếng Việt"
                                            style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: 13, padding: '4px 0', outline: 'none' }}
                                        />
                                    </div>
                                </div>
                            ))}
                            <button
                                onClick={addLine}
                                style={{ fontSize: 12, background: 'none', border: '1px dashed #2E2E2E', borderRadius: 10, padding: 12, color: 'var(--text-tertiary)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                            >
                                <Plus size={14} /> Thêm lượt thoại
                            </button>
                        </div>
                    </div>

                    <div>
                        <h3 style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 16 }}>
                            ── Từ vựng chính ──
                        </h3>
                        {keyVocab.map((v, idx) => (
                            <div key={idx} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                                <input
                                    value={v.word}
                                    onChange={(e) => updateVocab(idx, 'word', e.target.value)}
                                    placeholder="Từ mới"
                                    style={{ flex: 1, background: '#111', border: '1px solid #2E2E2E', borderRadius: 8, padding: '8px 12px', color: 'white', fontSize: 12, outline: 'none' }}
                                />
                                <input
                                    value={v.meaning_vi}
                                    onChange={(e) => updateVocab(idx, 'meaning_vi', e.target.value)}
                                    placeholder="Ý nghĩa"
                                    style={{ flex: 1.5, background: '#111', border: '1px solid #2E2E2E', borderRadius: 8, padding: '8px 12px', color: 'white', fontSize: 12, outline: 'none' }}
                                />
                                <button onClick={() => setKeyVocab(keyVocab.filter((_, i) => i !== idx))} style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer' }}>
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))}
                        <button
                            onClick={addVocab}
                            style={{ fontSize: 12, background: 'none', border: 'none', color: '#6366F1', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, marginTop: 8 }}
                        >
                            <Plus size={14} /> Thêm từ vựng chính
                        </button>
                    </div>

                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Tags</label>
                        <TagInput tags={tags} onChange={setTags} />
                    </div>
                </div>

                <div style={{ marginTop: 32, display: 'flex', gap: 12, paddingTop: 20, borderTop: '1px solid #2E2E2E' }}>
                    <button onClick={onClose} style={{ flex: 1, padding: '12px', borderRadius: 10, background: 'transparent', border: '1px solid #2E2E2E', color: 'white', fontWeight: 600, cursor: 'pointer' }}>Hủy</button>
                    <button
                        onClick={save}
                        disabled={!title || dialogue.length < 2}
                        style={{ flex: 1.5, padding: '12px', borderRadius: 10, background: (!title || dialogue.length < 2) ? '#2E2E2E' : '#6366F1', color: 'white', fontWeight: 700, cursor: 'pointer', border: 'none' }}
                    >
                        {initialData ? 'Cập nhật' : 'Lưu hội thoại'}
                    </button>
                </div>
            </div>
        </div>
    );
}
