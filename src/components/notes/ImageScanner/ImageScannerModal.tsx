'use client';

import { useState, useCallback } from 'react';
import { X, Camera } from 'lucide-react';
import { ScanLanguage, JPVocabExtracted, JPGrammarExtracted, JPConversationExtracted, ENVocabExtracted, ENGrammarExtracted, ScanResult } from './types';
import { ImageUploadStep } from './ImageUploadStep';
import { ScanLoadingStep } from './ScanLoadingStep';
import { ScanReviewStep } from './ScanReviewStep';
import { ScanSuccessStep } from './ScanSuccessStep';

type ScanStep = 'upload' | 'loading' | 'review' | 'success';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onItemsSaved?: () => void;
}

const STEP_LABELS: Record<ScanStep, string> = {
    upload: 'Tải ảnh',
    loading: 'Phân tích',
    review: 'Xem lại',
    success: 'Xong'
};

const STEP_ORDER: ScanStep[] = ['upload', 'loading', 'review', 'success'];

export function ImageScannerModal({ isOpen, onClose, onItemsSaved }: Props) {
    const [step, setStep] = useState<ScanStep>('upload');
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [scanResult, setScanResult] = useState<ScanResult | null>(null);
    const [modelUsed, setModelUsed] = useState<string>('');
    const [error, setError] = useState<string | null>(null);
    const [savedSummary, setSavedSummary] = useState({
        jp_vocabulary: 0,
        jp_grammar: 0,
        jp_conversation: 0,
        en_vocabulary: 0,
        en_grammar: 0
    });

    const resetScanner = useCallback(() => {
        setStep('upload');
        setPreviewUrl(null);
        setScanResult(null);
        setModelUsed('');
        setError(null);
    }, []);

    const handleAnalyze = useCallback(async (base64: string, mimeType: string, language: ScanLanguage) => {
        setPreviewUrl(`data:${mimeType};base64,${base64}`);
        setStep('loading');
        setError(null);

        try {
            const res = await fetch('/api/ai/image-scan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ image_base64: base64, mime_type: mimeType, language }),
            });

            const data = await res.json();
            if (!res.ok || data.error) throw new Error(data.error || 'Phân tích thất bại');

            setScanResult(data.result);
            setModelUsed(data.modelUsed);
            setStep('review');
        } catch (err: any) {
            setError(err.message || 'Có lỗi xảy ra');
            setStep('upload');
        }
    }, []);

    const handleSaveItems = useCallback((items: any[], listId: string | null) => {
        const summary = {
            jp_vocabulary: 0,
            jp_grammar: 0,
            jp_conversation: 0,
            en_vocabulary: 0,
            en_grammar: 0
        };

        items.forEach(item => {
            const cat = item.assigned_category;
            if (cat === 'skip') return;

            const storageKey = `notes_${cat}`;
            const existing = JSON.parse(localStorage.getItem(storageKey) || '[]');

            // Add unique ID and timestamp if not present
            const newItem = {
                ...item,
                id: `scanned-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                created_at: new Date().toISOString(),
                source: 'image_scan',
                list_id: listId // Associate with custom list if selected
            };

            localStorage.setItem(storageKey, JSON.stringify([newItem, ...existing]));
            (summary as any)[cat]++;
        });

        setSavedSummary(summary);
        setStep('success');
        onItemsSaved?.();
    }, [onItemsSaved]);

    if (!isOpen) return null;

    return (
        <div className="scan-modal-overlay" onClick={onClose} style={{ zIndex: 1000 }}>
            {/* Background Dim */}
            <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }} />

            <div
                className="scan-modal"
                onClick={(e) => e.stopPropagation()}
                style={{
                    position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                    width: '95%', maxWidth: 800, height: '90vh', maxHeight: 700,
                    background: 'var(--bg-secondary)', borderRadius: 24, padding: 20,
                    display: 'flex', flexDirection: 'column', overflow: 'hidden',
                    boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', border: '1px solid var(--border-primary)'
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--accent-japanese-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Camera size={20} style={{ color: '#6366F1' }} />
                        </div>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>AI Note Scanner</h2>
                    </div>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}>
                        <X size={24} />
                    </button>
                </div>

                {/* Step Steps Indicator */}
                <div style={{ display: 'flex', gap: 4, marginBottom: 24 }}>
                    {STEP_ORDER.map((s, idx) => (
                        <div key={s} style={{ flex: 1 }}>
                            <div
                                style={{
                                    height: 4, borderRadius: 2,
                                    background: STEP_ORDER.indexOf(step) >= idx ? 'linear-gradient(90deg, #6366F1, #10B981)' : 'var(--border-secondary)',
                                    opacity: STEP_ORDER.indexOf(step) >= idx ? 1 : 0.3,
                                    transition: 'all 0.3s'
                                }}
                            />
                            <div style={{ fontSize: 10, fontWeight: 700, marginTop: 4, color: STEP_ORDER.indexOf(step) === idx ? 'var(--text-primary)' : 'var(--text-tertiary)' }}>
                                {STEP_LABELS[s]}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Content Area */}
                <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
                    {step === 'upload' && <ImageUploadStep onAnalyze={handleAnalyze} />}
                    {step === 'loading' && <ScanLoadingStep previewUrl={previewUrl} />}
                    {step === 'review' && scanResult && (
                        <ScanReviewStep
                            result={scanResult}
                            modelUsed={modelUsed}
                            previewUrl={previewUrl}
                            onBack={() => setStep('upload')}
                            onSave={handleSaveItems}
                        />
                    )}
                    {step === 'success' && (
                        <ScanSuccessStep
                            savedSummary={savedSummary}
                            onScanAnother={resetScanner}
                            onViewNotes={onClose}
                        />
                    )}
                </div>

                {error && (
                    <div style={{ position: 'absolute', bottom: 20, left: 20, right: 20, background: '#EF4444', color: 'white', padding: '12px 16px', borderRadius: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 13, fontWeight: 600 }}>{error}</span>
                        <button onClick={() => setError(null)} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', borderRadius: 4, padding: '4px 8px', fontSize: 11, cursor: 'pointer' }}>Đóng</button>
                    </div>
                )}
            </div>
        </div>
    );
}
