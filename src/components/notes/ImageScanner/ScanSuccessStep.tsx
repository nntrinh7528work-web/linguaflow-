'use client';

import { CheckCircle2, List, Camera } from 'lucide-react';

interface Props {
    savedSummary: {
        jp_vocabulary: number;
        jp_grammar: number;
        jp_conversation: number;
        en_vocabulary: number;
        en_grammar: number;
    };
    onScanAnother: () => void;
    onViewNotes: () => void;
}

export function ScanSuccessStep({ savedSummary, onScanAnother, onViewNotes }: Props) {
    const total = Object.values(savedSummary).reduce((a, b) => a + b, 0);

    return (
        <div className="scan-success-step" style={{ textAlign: 'center', padding: '40px 20px' }}>
            <div
                style={{
                    display: 'flex', justifyContent: 'center', marginBottom: 24,
                    animation: 'bounce-success 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)'
                }}
            >
                <div
                    style={{
                        width: 80, height: 80, borderRadius: '50%', background: '#10B98115',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}
                >
                    <CheckCircle2 size={48} style={{ color: '#10B981' }} />
                </div>
            </div>

            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0 0 12px 0' }}>Lưu thành công!</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>
                Đã thêm <strong>{total}</strong> mục mới vào ghi chú của bạn.
            </p>

            {/* Breakdown */}
            <div
                style={{
                    display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12,
                    maxWidth: 400, margin: '0 auto 40px auto', background: 'var(--bg-tertiary)',
                    padding: 16, borderRadius: 12, textAlign: 'left'
                }}
            >
                {savedSummary.jp_vocabulary > 0 && <SummaryItem label="Từ vựng [JP]" count={savedSummary.jp_vocabulary} color="#6366F1" />}
                {savedSummary.jp_grammar > 0 && <SummaryItem label="Ngữ pháp [JP]" count={savedSummary.jp_grammar} color="#6366F1" />}
                {savedSummary.jp_conversation > 0 && <SummaryItem label="Hội thoại [JP]" count={savedSummary.jp_conversation} color="#6366F1" />}
                {savedSummary.en_vocabulary > 0 && <SummaryItem label="Từ vựng [EN]" count={savedSummary.en_vocabulary} color="#10B981" />}
                {savedSummary.en_grammar > 0 && <SummaryItem label="Ngữ pháp [EN]" count={savedSummary.en_grammar} color="#10B981" />}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 400, margin: '0 auto' }}>
                <button
                    className="btn btn-primary"
                    onClick={onViewNotes}
                    style={{ width: '100%', padding: '12px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                >
                    <List size={18} /> Xem ghi chú ngay
                </button>
                <button
                    className="btn btn-secondary"
                    onClick={onScanAnother}
                    style={{ width: '100%', padding: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                >
                    <Camera size={18} /> Tiếp tục quét ảnh khác
                </button>
            </div>

            <style jsx>{`
        @keyframes bounce-success {
          0% { transform: scale(0.5); opacity: 0; }
          60% { transform: scale(1.1); }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
        </div>
    );
}

function SummaryItem({ label, count, color }: { label: string; count: number; color: string }) {
    return (
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
            <span style={{ color: 'var(--text-secondary)' }}>{label}:</span>
            <span style={{ fontWeight: 700, color }}>+{count}</span>
        </div>
    );
}
