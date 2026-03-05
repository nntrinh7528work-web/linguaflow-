'use client';

import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';

interface Props {
    previewUrl: string | null;
}

const STEPS = [
    { emoji: '⏳', label: 'Đang tải ảnh lên...' },
    { emoji: '🔍', label: 'AI đang nhận dạng văn bản...' },
    { emoji: '🧠', label: 'Đang phân tích từ vựng...' },
];

export function ScanLoadingStep({ previewUrl }: Props) {
    const [currentStep, setCurrentStep] = useState(0);
    const [showSlowMessage, setShowSlowMessage] = useState(false);

    useEffect(() => {
        const t1 = setTimeout(() => setCurrentStep(1), 1500);
        const t2 = setTimeout(() => setCurrentStep(2), 3500);
        const t3 = setTimeout(() => setShowSlowMessage(true), 8000);
        return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
    }, []);

    return (
        <div className="scan-loading-step">
            <div className="scan-loading-content">
                {previewUrl && (
                    <div className="scan-loading-preview">
                        <img src={previewUrl} alt="Scanning" className="scan-loading-img" />
                    </div>
                )}
                <div className="scan-loading-info">
                    <div className="scan-loading-spinner">
                        <Loader2 size={48} className="spin" style={{ color: 'var(--primary)' }} />
                    </div>

                    <div className="scan-loading-steps">
                        {STEPS.map((step, i) => (
                            <div
                                key={i}
                                className={`scan-loading-step-item ${i < currentStep ? 'scan-step-done' : i === currentStep ? 'scan-step-active' : 'scan-step-pending'}`}
                            >
                                <span className="scan-step-indicator">
                                    {i < currentStep ? '✅' : step.emoji}
                                </span>
                                <span>{step.label}</span>
                            </div>
                        ))}
                    </div>

                    {showSlowMessage && (
                        <p className="scan-slow-message">
                            Ảnh phức tạp, đang xử lý thêm...
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
