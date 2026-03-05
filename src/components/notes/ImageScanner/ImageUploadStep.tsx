'use client';

import { useState, useRef, DragEvent } from 'react';
import { Upload, X } from 'lucide-react';
import { ScanLanguage, ImageType } from './types';

interface Props {
    onAnalyze: (base64: string, mimeType: string, language: ScanLanguage) => void;
}

const IMAGE_TYPE_CHIPS: { type: ImageType; label: string; emoji: string }[] = [
    { type: 'textbook', label: 'Sách / giáo trình', emoji: '📖' },
    { type: 'subtitle', label: 'Ảnh chụp phụ đề', emoji: '🎬' },
    { type: 'handwritten', label: 'Ghi chú viết tay', emoji: '✍️' },
    { type: 'other', label: 'Khác', emoji: '🗂️' },
];

export function ImageUploadStep({ onAnalyze }: Props) {
    const [language, setLanguage] = useState<ScanLanguage>('japanese');
    const [preview, setPreview] = useState<string | null>(null);
    const [imageData, setImageData] = useState<{ base64: string; mimeType: string } | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const MAX_SIZE_MB = 10;

    const processFile = (file: File) => {
        setError(null);
        if (file.size > MAX_SIZE_MB * 1024 * 1024) {
            setError(`Ảnh quá lớn (${(file.size / 1024 / 1024).toFixed(1)}MB). Tối đa ${MAX_SIZE_MB}MB.`);
            return;
        }
        if (!file.type.match(/image\/(jpeg|png|webp|heic)/)) {
            setError('Định dạng không hỗ trợ. Chấp nhận: JPG, PNG, WebP, HEIC.');
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            const dataUrl = reader.result as string;
            setPreview(dataUrl);
            const base64 = dataUrl.split(',')[1];
            setImageData({ base64, mimeType: file.type });
        };
        reader.readAsDataURL(file);
    };

    const handleDrop = (e: DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) processFile(file);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) processFile(file);
    };

    const clearImage = () => {
        setPreview(null);
        setImageData(null);
        setError(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    return (
        <div className="scan-upload-step">
            {/* Drop zone or preview */}
            {!preview ? (
                <div
                    className={`scan-dropzone ${isDragging ? 'scan-dropzone-active' : ''}`}
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                >
                    <Upload size={48} className="scan-dropzone-icon" />
                    <p className="scan-dropzone-text">Kéo thả ảnh vào đây hoặc nhấn để chọn</p>
                    <p className="scan-dropzone-hint">JPG, PNG, WebP, HEIC — tối đa 10MB</p>
                </div>
            ) : (
                <div className="scan-preview">
                    <img src={preview} alt="Preview" className="scan-preview-img" />
                    <button onClick={clearImage} className="scan-preview-remove" title="Xóa ảnh">
                        <X size={16} />
                    </button>
                </div>
            )}

            <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/heic"
                onChange={handleFileChange}
                style={{ display: 'none' }}
            />

            {error && <p className="scan-error">{error}</p>}

            {/* Image type chips */}
            <div className="scan-type-chips">
                {IMAGE_TYPE_CHIPS.map((chip) => (
                    <span key={chip.type} className="scan-type-chip">
                        {chip.emoji} {chip.label}
                    </span>
                ))}
            </div>

            {/* Language selector */}
            <div className="scan-lang-selector">
                <span className="scan-lang-label">Ngôn ngữ:</span>
                {([
                    { value: 'japanese' as ScanLanguage, label: '🇯🇵 Tiếng Nhật' },
                    { value: 'english' as ScanLanguage, label: '🇬🇧 Tiếng Anh' },
                    { value: 'auto' as ScanLanguage, label: '🔍 Tự phát hiện' },
                ]).map((opt) => (
                    <button
                        key={opt.value}
                        className={`scan-lang-pill ${language === opt.value ? 'scan-lang-pill-active' : ''}`}
                        onClick={() => setLanguage(opt.value)}
                    >
                        {opt.label}
                    </button>
                ))}
            </div>

            {/* Analyze button */}
            <button
                className="btn btn-primary scan-analyze-btn"
                disabled={!imageData}
                onClick={() => imageData && onAnalyze(imageData.base64, imageData.mimeType, language)}
            >
                🔍 Phân tích ảnh
            </button>
        </div>
    );
}
