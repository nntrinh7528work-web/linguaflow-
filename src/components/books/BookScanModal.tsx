'use client';

import { useState, useRef, useCallback } from 'react';
import {
    X, Camera, Upload, Loader2, Sparkles, ChevronLeft,
    BookOpen, Quote, Lightbulb, MessageSquare, FileText,
    CheckCircle2, RefreshCw, Copy, Check, ScanLine, Image as ImageIcon,
} from 'lucide-react';
import '@/styles/book-scan-modal.css';

// ─── Types ───
interface ScanResult {
    detected_language: 'vietnamese' | 'english' | 'japanese' | 'other';
    page_number: number | null;
    raw_text: string;
    summary: string;
    key_lessons: string[];
    notable_quotes: Array<{ text: string; page: number | null; note: string }>;
    personal_reflection_prompt: string;
}

interface BookScanModalProps {
    bookTitle: string;
    onClose: () => void;
    onApplyToForm?: (data: {
        summary?: string;
        key_lessons?: string;
        quotes?: Array<{ text: string; page?: number; note?: string }>;
    }) => void;
}

type Step = 'upload' | 'scanning' | 'result';

const LANG_LABELS: Record<string, string> = {
    vietnamese: '🇻🇳 Tiếng Việt',
    english: '🇬🇧 English',
    japanese: '🇯🇵 日本語',
    other: '🌐 Khác',
};

// ─── Loading steps ───
const SCAN_STEPS = [
    { id: 'ocr', label: 'Đọc văn bản từ ảnh...' },
    { id: 'analyze', label: 'Phân tích nội dung...' },
    { id: 'extract', label: 'Trích xuất bài học & trích dẫn...' },
    { id: 'synthesize', label: 'Tổng hợp kiến thức...' },
];

function fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const result = reader.result as string;
            resolve(result.split(',')[1]);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// ─── Main Component ───
export function BookScanModal({ bookTitle, onClose, onApplyToForm }: BookScanModalProps) {
    const [step, setStep] = useState<Step>('upload');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string>('');
    const [dragActive, setDragActive] = useState(false);
    const [scanning, setScanning] = useState(false);
    const [activeScanStep, setActiveScanStep] = useState(0);
    const [result, setResult] = useState<ScanResult | null>(null);
    const [modelUsed, setModelUsed] = useState('');
    const [error, setError] = useState('');
    const [copied, setCopied] = useState<string | null>(null);
    const [multiImages, setMultiImages] = useState<File[]>([]);
    const [multiResults, setMultiResults] = useState<ScanResult[]>([]);
    const [synthesizedKnowledge, setSynthesizedKnowledge] = useState<string>('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const cameraInputRef = useRef<HTMLInputElement>(null);

    // Animate through steps during scanning
    const animateScanSteps = useCallback(() => {
        let i = 0;
        const interval = setInterval(() => {
            i++;
            if (i < SCAN_STEPS.length) setActiveScanStep(i);
            else clearInterval(interval);
        }, 1400);
        return interval;
    }, []);

    function handleFileSelect(files: FileList | null) {
        if (!files || files.length === 0) return;
        const selected = Array.from(files).filter(f => f.type.startsWith('image/'));
        if (selected.length === 0) { setError('Chỉ hỗ trợ file ảnh (JPG, PNG, WEBP, HEIC)'); return; }
        setError('');
        if (selected.length === 1) {
            setImageFile(selected[0]);
            setImagePreview(URL.createObjectURL(selected[0]));
            setMultiImages([]);
        } else {
            setMultiImages(selected);
            setImageFile(selected[0]);
            setImagePreview(URL.createObjectURL(selected[0]));
        }
    }

    function handleDrop(e: React.DragEvent) {
        e.preventDefault();
        setDragActive(false);
        handleFileSelect(e.dataTransfer.files);
    }

    async function scanSingleImage(file: File): Promise<{ result: ScanResult; modelUsed: string }> {
        const base64 = await fileToBase64(file);
        const res = await fetch('/api/ai/book-scan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image_base64: base64, mime_type: file.type }),
        });
        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || 'Có lỗi xảy ra khi phân tích ảnh');
        }
        return res.json();
    }

    function synthesizeMultipleResults(results: ScanResult[]): string {
        const allLessons = results.flatMap(r => r.key_lessons);
        const uniq = Array.from(new Set(allLessons)).slice(0, 8);
        const lines = [
            `📚 **Tổng hợp từ ${results.length} trang sách "**${bookTitle}**"**\n`,
            '## 📝 Tóm tắt chung',
            results.map((r, i) => `**Trang ${i + 1}:** ${r.summary}`).join('\n'),
            '\n## 🎯 Bài học tổng hợp',
            uniq.map((l, i) => `${i + 1}. ${l}`).join('\n'),
            '\n## 💬 Trích dẫn nổi bật',
            results.flatMap(r => r.notable_quotes).slice(0, 5)
                .map(q => `> "${q.text}"\n> — ${q.note}`).join('\n\n'),
        ];
        return lines.join('\n');
    }

    async function handleScan() {
        if (!imageFile) { setError('Vui lòng chọn ảnh trước'); return; }
        setScanning(true);
        setStep('scanning');
        setActiveScanStep(0);
        setError('');
        const interval = animateScanSteps();

        try {
            if (multiImages.length > 1) {
                // Scan all images in parallel
                const responses = await Promise.all(multiImages.map(scanSingleImage));
                clearInterval(interval);
                const results = responses.map(r => r.result);
                setMultiResults(results);
                setResult(results[0]);
                setModelUsed(responses[0]?.modelUsed || '');
                setSynthesizedKnowledge(synthesizeMultipleResults(results));
            } else {
                const { result: scanResult, modelUsed: model } = await scanSingleImage(imageFile);
                clearInterval(interval);
                setResult(scanResult);
                setModelUsed(model);
            }
            setActiveScanStep(SCAN_STEPS.length - 1);
            setTimeout(() => { setStep('result'); setScanning(false); }, 500);
        } catch (err) {
            clearInterval(interval);
            setError(err instanceof Error ? err.message : 'Có lỗi xảy ra');
            setStep('upload');
            setScanning(false);
        }
    }

    async function copyToClipboard(text: string, id: string) {
        await navigator.clipboard.writeText(text);
        setCopied(id);
        setTimeout(() => setCopied(null), 2000);
    }

    function handleApplyToNote() {
        if (!result) return;
        onApplyToForm?.({
            summary: result.summary,
            key_lessons: result.key_lessons.join('\n'),
            quotes: result.notable_quotes.map(q => ({
                text: q.text,
                page: q.page ?? undefined,
                note: q.note,
            })),
        });
        onClose();
    }

    function handleReset() {
        setStep('upload');
        setImageFile(null);
        setImagePreview('');
        setResult(null);
        setMultiImages([]);
        setMultiResults([]);
        setSynthesizedKnowledge('');
        setError('');
        setActiveScanStep(0);
    }

    const totalPages = multiResults.length || (result ? 1 : 0);

    return (
        <div className="bscan-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
            <div className="bscan-modal">
                {/* ── Header ── */}
                <div className="bscan-header">
                    <div className="bscan-header-left">
                        <div className="bscan-header-icon">
                            <ScanLine size={18} />
                        </div>
                        <div>
                            <h2 className="bscan-title">Scan ảnh sách</h2>
                            <p className="bscan-subtitle">AI tổng hợp kiến thức từ ảnh chụp trang sách</p>
                        </div>
                    </div>
                    <button className="bscan-close" onClick={onClose} aria-label="Đóng">
                        <X size={18} />
                    </button>
                </div>

                {/* ── Progress bar ── */}
                <div className="bscan-progress">
                    {(['upload', 'scanning', 'result'] as Step[]).map((s, i) => (
                        <div
                            key={s}
                            className={`bscan-progress-step ${step === s ? 'bscan-progress-active' : i < ['upload', 'scanning', 'result'].indexOf(step) ? 'bscan-progress-done' : ''}`}
                        >
                            <div className="bscan-progress-dot" />
                            <span className="bscan-progress-label">
                                {s === 'upload' ? '📁 Chọn ảnh' : s === 'scanning' ? '🔍 Phân tích' : '✨ Kết quả'}
                            </span>
                        </div>
                    ))}
                </div>

                {/* ── Body ── */}
                <div className="bscan-body">
                    {/* ── STEP 1: Upload ── */}
                    {step === 'upload' && (
                        <div className="bscan-upload">
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                multiple
                                className="bscan-hidden-input"
                                onChange={e => handleFileSelect(e.target.files)}
                            />
                            <input
                                ref={cameraInputRef}
                                type="file"
                                accept="image/*"
                                capture="environment"
                                className="bscan-hidden-input"
                                onChange={e => handleFileSelect(e.target.files)}
                            />

                            {!imageFile ? (
                                <div
                                    className={`bscan-dropzone ${dragActive ? 'bscan-dropzone-active' : ''}`}
                                    onDragOver={e => { e.preventDefault(); setDragActive(true); }}
                                    onDragLeave={() => setDragActive(false)}
                                    onDrop={handleDrop}
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <div className="bscan-dropzone-icon">
                                        <ImageIcon size={40} />
                                    </div>
                                    <p className="bscan-dropzone-title">Kéo thả hoặc nhấn để chọn ảnh</p>
                                    <p className="bscan-dropzone-hint">JPG, PNG, WEBP · Chọn nhiều ảnh để scan nhiều trang</p>
                                    <div className="bscan-dropzone-btns">
                                        <button
                                            type="button"
                                            className="bscan-btn-outline"
                                            onClick={e => { e.stopPropagation(); fileInputRef.current?.click(); }}
                                        >
                                            <Upload size={15} /> Từ thiết bị
                                        </button>
                                        <button
                                            type="button"
                                            className="bscan-btn-outline"
                                            onClick={e => { e.stopPropagation(); cameraInputRef.current?.click(); }}
                                        >
                                            <Camera size={15} /> Chụp ảnh
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="bscan-preview-section">
                                    <div className="bscan-preview-wrapper">
                                        <img src={imagePreview} alt="Preview" className="bscan-preview-img" />
                                        <button
                                            className="bscan-preview-remove"
                                            onClick={handleReset}
                                            aria-label="Xóa ảnh"
                                        >
                                            <X size={14} />
                                        </button>
                                        {multiImages.length > 1 && (
                                            <div className="bscan-multi-badge">
                                                {multiImages.length} ảnh
                                            </div>
                                        )}
                                    </div>

                                    {multiImages.length > 1 && (
                                        <div className="bscan-multi-thumbs">
                                            {multiImages.slice(0, 6).map((f, i) => (
                                                <img
                                                    key={i}
                                                    src={URL.createObjectURL(f)}
                                                    alt={`Page ${i + 1}`}
                                                    className="bscan-thumb"
                                                />
                                            ))}
                                            {multiImages.length > 6 && (
                                                <div className="bscan-thumb bscan-thumb-more">
                                                    +{multiImages.length - 6}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    <div className="bscan-upload-info">
                                        <BookOpen size={14} />
                                        <span>
                                            {multiImages.length > 1
                                                ? `${multiImages.length} trang sách · AI sẽ tổng hợp kiến thức từ tất cả`
                                                : `1 trang sách · AI sẽ phân tích và tổng hợp kiến thức`}
                                        </span>
                                        <button
                                            className="bscan-change-btn"
                                            onClick={() => fileInputRef.current?.click()}
                                        >
                                            Đổi ảnh
                                        </button>
                                    </div>
                                </div>
                            )}

                            {error && <p className="bscan-error">{error}</p>}

                            <button
                                className="bscan-scan-btn btn btn-primary"
                                onClick={handleScan}
                                disabled={!imageFile || scanning}
                            >
                                <Sparkles size={16} />
                                {multiImages.length > 1 ? `Phân tích ${multiImages.length} ảnh` : 'Phân tích với AI'}
                            </button>
                        </div>
                    )}

                    {/* ── STEP 2: Scanning ── */}
                    {step === 'scanning' && (
                        <div className="bscan-scanning">
                            <div className="bscan-scanning-layout">
                                <div className="bscan-scanning-preview">
                                    <img src={imagePreview} alt="Đang phân tích" className="bscan-scanning-img" />
                                    <div className="bscan-scanning-overlay">
                                        <div className="bscan-scan-beam" />
                                    </div>
                                </div>
                                <div className="bscan-scanning-info">
                                    <div className="bscan-scanning-spinner">
                                        <Loader2 size={32} className="spin" style={{ color: 'var(--primary)' }} />
                                    </div>
                                    <p className="bscan-scanning-title">AI đang đọc sách...</p>
                                    <p className="bscan-scanning-book">"{bookTitle}"</p>
                                    <div className="bscan-step-list">
                                        {SCAN_STEPS.map((s, i) => (
                                            <div
                                                key={s.id}
                                                className={`bscan-step-item ${i < activeScanStep ? 'bscan-step-done' : i === activeScanStep ? 'bscan-step-active' : 'bscan-step-pending'}`}
                                            >
                                                <span className="bscan-step-icon">
                                                    {i < activeScanStep ? '✅' : i === activeScanStep ? '⏳' : '○'}
                                                </span>
                                                <span>{s.label}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── STEP 3: Result ── */}
                    {step === 'result' && result && (
                        <div className="bscan-result">
                            {/* Result header */}
                            <div className="bscan-result-header">
                                <button className="bscan-back-btn" onClick={handleReset}>
                                    <ChevronLeft size={15} /> Scan lại
                                </button>
                                <div className="bscan-result-meta">
                                    {result.page_number && (
                                        <span className="bscan-page-badge">Trang {result.page_number}</span>
                                    )}
                                    {totalPages > 1 && (
                                        <span className="bscan-page-badge bscan-page-badge-multi">
                                            {totalPages} trang
                                        </span>
                                    )}
                                    <span className="bscan-lang-badge">
                                        {LANG_LABELS[result.detected_language] || result.detected_language}
                                    </span>
                                    <span className="bscan-model-badge">{modelUsed}</span>
                                </div>
                            </div>

                            {/* Multi-page synthesis */}
                            {totalPages > 1 && synthesizedKnowledge && (
                                <div className="bscan-synthesis-card">
                                    <div className="bscan-section-header">
                                        <span className="bscan-section-icon">🔗</span>
                                        <h3 className="bscan-section-title">Kiến thức tổng hợp ({totalPages} trang)</h3>
                                        <button
                                            className="bscan-copy-btn"
                                            onClick={() => copyToClipboard(synthesizedKnowledge, 'synthesis')}
                                        >
                                            {copied === 'synthesis' ? <Check size={13} /> : <Copy size={13} />}
                                        </button>
                                    </div>
                                    <div className="bscan-synthesis-content">
                                        {multiResults.map((r, i) => (
                                            <div key={i} className="bscan-page-summary">
                                                <span className="bscan-page-dot">📖 Trang {i + 1}</span>
                                                <p>{r.summary}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Summary */}
                            <div className="bscan-card">
                                <div className="bscan-section-header">
                                    <FileText size={15} className="bscan-section-icon-svg" />
                                    <h3 className="bscan-section-title">Tóm tắt nội dung</h3>
                                    <button
                                        className="bscan-copy-btn"
                                        onClick={() => copyToClipboard(result.summary, 'summary')}
                                    >
                                        {copied === 'summary' ? <Check size={13} /> : <Copy size={13} />}
                                    </button>
                                </div>
                                <p className="bscan-summary-text">{result.summary}</p>
                            </div>

                            {/* Key Lessons */}
                            {result.key_lessons.length > 0 && (
                                <div className="bscan-card">
                                    <div className="bscan-section-header">
                                        <Lightbulb size={15} className="bscan-section-icon-svg bscan-icon-yellow" />
                                        <h3 className="bscan-section-title">Bài học rút ra</h3>
                                        <button
                                            className="bscan-copy-btn"
                                            onClick={() => copyToClipboard(result.key_lessons.join('\n'), 'lessons')}
                                        >
                                            {copied === 'lessons' ? <Check size={13} /> : <Copy size={13} />}
                                        </button>
                                    </div>
                                    <ul className="bscan-lessons-list">
                                        {result.key_lessons.map((lesson, i) => (
                                            <li key={i} className="bscan-lesson-item">
                                                <CheckCircle2 size={14} className="bscan-lesson-check" />
                                                <span>{lesson}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* Notable Quotes */}
                            {result.notable_quotes.length > 0 && (
                                <div className="bscan-card">
                                    <div className="bscan-section-header">
                                        <Quote size={15} className="bscan-section-icon-svg bscan-icon-purple" />
                                        <h3 className="bscan-section-title">Trích dẫn nổi bật</h3>
                                    </div>
                                    <div className="bscan-quotes-list">
                                        {result.notable_quotes.map((q, i) => (
                                            <div key={i} className="bscan-quote-card">
                                                <blockquote className="bscan-quote-text">"{q.text}"</blockquote>
                                                {q.note && <p className="bscan-quote-note">💡 {q.note}</p>}
                                                {q.page && (
                                                    <span className="bscan-quote-page">Trang {q.page}</span>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Reflection */}
                            {result.personal_reflection_prompt && (
                                <div className="bscan-card bscan-reflection-card">
                                    <div className="bscan-section-header">
                                        <MessageSquare size={15} className="bscan-section-icon-svg bscan-icon-green" />
                                        <h3 className="bscan-section-title">Câu hỏi suy ngẫm</h3>
                                    </div>
                                    <p className="bscan-reflection-text">{result.personal_reflection_prompt}</p>
                                </div>
                            )}

                            {/* Raw text (collapsed) */}
                            {result.raw_text && (
                                <details className="bscan-raw-details">
                                    <summary className="bscan-raw-summary">
                                        <FileText size={13} /> Văn bản gốc từ ảnh
                                    </summary>
                                    <pre className="bscan-raw-text">{result.raw_text}</pre>
                                </details>
                            )}

                            {/* Action bar */}
                            <div className="bscan-action-bar">
                                <button className="bscan-btn-secondary" onClick={handleReset}>
                                    <RefreshCw size={14} /> Scan trang khác
                                </button>
                                {onApplyToForm && (
                                    <button className="btn btn-primary bscan-apply-btn" onClick={handleApplyToNote}>
                                        <BookOpen size={14} /> Áp dụng vào ghi chép
                                    </button>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
