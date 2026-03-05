'use client';

import { useState, useCallback, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { AIFillButton, AIStatus } from '../shared/AIFillButton';
import { ExampleSentenceInput } from '../shared/ExampleSentenceInput';
import { TagInput } from '../shared/TagInput';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: any) => void;
    initialData?: any;
}

export function ENVocabularyModal({ isOpen, onClose, onSave, initialData }: Props) {
    const [word, setWord] = useState(initialData?.word || '');
    const [ipa, setIpa] = useState(initialData?.pronunciation_ipa || '');
    const [viPronun, setViPronun] = useState(initialData?.pronunciation_vi || '');
    const [meaning, setMeaning] = useState(initialData?.meaning_vi || '');
    const [type, setType] = useState(initialData?.word_type || 'noun');
    const [register, setRegister] = useState(initialData?.register || 'neutral');
    const [synonyms, setSynonyms] = useState<string[]>(initialData?.synonyms || []);
    const [antonyms, setAntonyms] = useState<string[]>(initialData?.antonyms || []);
    const [collocations, setCollocations] = useState<string[]>(initialData?.collocations || []);
    const [sentences, setSentences] = useState<any[]>(initialData?.example_sentences || []);
    const [hook, setHook] = useState(initialData?.memory_hook || '');
    const [tags, setTags] = useState<string[]>(initialData?.tags || []);

    const [aiStatus, setAiStatus] = useState<AIStatus>('idle');

    useEffect(() => {
        if (isOpen && !initialData) {
            setWord('');
            setIpa('');
            setViPronun('');
            setMeaning('');
            setType('noun');
            setRegister('neutral');
            setSynonyms([]);
            setAntonyms([]);
            setCollocations([]);
            setSentences([]);
            setHook('');
            setTags([]);
            setAiStatus('idle');
        }
    }, [isOpen, initialData]);

    const handleAutoFill = async () => {
        if (!word.trim()) return;
        setAiStatus('loading');

        try {
            const res = await fetch('/api/ai/auto-fill', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type: 'en_vocabulary', word: word }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error);

            const result = data.result;
            if (result.pronunciation_ipa) setIpa(result.pronunciation_ipa);
            if (result.pronunciation_vi) setViPronun(result.pronunciation_vi);
            if (result.meaning_vi) setMeaning(result.meaning_vi);
            if (result.word_type) setType(result.word_type);
            if (result.register) setRegister(result.register);
            if (result.synonyms) setSynonyms(result.synonyms);
            if (result.antonyms) setAntonyms(result.antonyms);
            if (result.collocations) setCollocations(result.collocations);
            if (result.example_sentences) setSentences(result.example_sentences);
            if (result.memory_hook) setHook(result.memory_hook);
            if (result.tags) setTags(result.tags);

            setAiStatus('success');
            setTimeout(() => setAiStatus('idle'), 2000);
        } catch (err) {
            setAiStatus('error');
        }
    };

    const save = () => {
        if (!word || !meaning) return;
        onSave({
            word,
            pronunciation_ipa: ipa,
            pronunciation_vi: viPronun,
            meaning_vi: meaning,
            word_type: type,
            register,
            synonyms,
            antonyms,
            collocations,
            example_sentences: sentences,
            memory_hook: hook,
            tags,
            assigned_category: 'en_vocabulary'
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
                        {initialData ? 'Edit Vocabulary' : '[ENG] Thêm từ vựng mới'}
                    </h2>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}>
                        <X size={20} />
                    </button>
                </div>

                <div style={{ marginBottom: 24 }}>
                    <AIFillButton status={aiStatus} onClick={handleAutoFill} language="english" />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Từ *</label>
                        <input
                            autoFocus
                            value={word}
                            onChange={(e) => setWord(e.target.value)}
                            onBlur={() => word.trim() && !meaning && handleAutoFill()}
                            placeholder="VD: persevere"
                            style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '12px 16px', color: 'white', fontSize: 15, outline: 'none' }}
                            className="focus-emerald"
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                        <div>
                            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Phát âm IPA</label>
                            <input
                                value={ipa}
                                onChange={(e) => setIpa(e.target.value)}
                                placeholder="/ˌpɜːrsɪˈvɪər/"
                                style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '10px 14px', color: 'white', fontSize: 13, outline: 'none' }}
                            />
                        </div>
                        <div>
                            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Phiên âm (Tiếng Việt)</label>
                            <input
                                value={viPronun}
                                onChange={(e) => setViPronun(e.target.value)}
                                placeholder="pơ-xi-via"
                                style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '10px 14px', color: 'white', fontSize: 13, outline: 'none' }}
                            />
                        </div>
                    </div>

                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Nghĩa (Tiếng Việt) *</label>
                        <input
                            value={meaning}
                            onChange={(e) => setMeaning(e.target.value)}
                            placeholder="kiên trì, bền bỉ..."
                            style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '12px 16px', color: 'white', fontSize: 14, outline: 'none' }}
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                        <div>
                            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Loại từ</label>
                            <select
                                value={type}
                                onChange={(e) => setType(e.target.value)}
                                style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '10px 14px', color: 'white', fontSize: 13, outline: 'none' }}
                            >
                                <option value="verb">Động từ</option>
                                <option value="noun">Danh từ</option>
                                <option value="adjective">Tính từ</option>
                                <option value="adverb">Trạng từ</option>
                                <option value="phrasal verb">Phrasal verb</option>
                                <option value="idiom">Thành ngữ</option>
                            </select>
                        </div>
                        <div>
                            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Văn phong</label>
                            <select
                                value={register}
                                onChange={(e) => setRegister(e.target.value)}
                                style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '10px 14px', color: 'white', fontSize: 13, outline: 'none' }}
                            >
                                <option value="formal">Trang trọng</option>
                                <option value="informal">Thông thường</option>
                                <option value="slang">Tiếng lóng</option>
                                <option value="academic">Học thuật</option>
                                <option value="business">Kinh doanh</option>
                                <option value="neutral">Trung tính</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Từ đồng nghĩa</label>
                        <input
                            value={synonyms.join(', ')}
                            onChange={(e) => setSynonyms(e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                            placeholder="persist, endure, press on"
                            style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '10px 14px', color: 'white', fontSize: 13, outline: 'none' }}
                        />
                    </div>

                    <ExampleSentenceInput mode="en" sentences={sentences} onChange={setSentences} />

                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Collocations</label>
                        <input
                            value={collocations.join(' · ')}
                            onChange={(e) => setCollocations(e.target.value.split(/·|,/).map(s => s.trim()).filter(Boolean))}
                            placeholder="persevere with sth · persevere in doing sth"
                            style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '10px 14px', color: 'white', fontSize: 13, outline: 'none' }}
                        />
                    </div>

                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>💡 Mẹo nhớ</label>
                        <textarea
                            value={hook}
                            onChange={(e) => setHook(e.target.value)}
                            placeholder="Ví dụ: 'per'(qua hết) + 'severe'(khắc nghiệt)..."
                            style={{ width: '100%', background: '#111', border: '1px solid #2E2E2E', borderRadius: 10, padding: '12px 16px', color: 'white', fontSize: 14, outline: 'none', minHeight: 80 }}
                        />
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
                        disabled={!word || !meaning}
                        style={{ flex: 1.5, padding: '12px', borderRadius: 10, background: (!word || !meaning) ? '#2E2E2E' : '#10B981', color: 'white', fontWeight: 700, cursor: 'pointer', border: 'none' }}
                    >
                        {initialData ? 'Update' : 'Lưu từ vựng'}
                    </button>
                </div>
            </div>

            <style jsx>{`
        .focus-emerald:focus {
          border-color: #10B981 !important;
          box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2);
        }
      `}</style>
        </div>
    );
}
