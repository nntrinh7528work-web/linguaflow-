'use client';

import { Trash2 } from 'lucide-react';
import { Quote } from '@/types/books';

interface QuoteInputProps {
    quote: Quote;
    index: number;
    onChange: (index: number, updated: Quote) => void;
    onRemove: (index: number) => void;
}

export function QuoteInput({ quote, index, onChange, onRemove }: QuoteInputProps) {
    return (
        <div className="quote-input-card">
            <div className="quote-input-header">
                <span className="quote-input-label">Trích dẫn {index + 1}</span>
                <button
                    type="button"
                    className="btn btn-ghost quote-remove-btn"
                    onClick={() => onRemove(index)}
                    aria-label="Xóa trích dẫn"
                >
                    <Trash2 size={14} />
                </button>
            </div>

            <textarea
                className="input textarea quote-text-input"
                placeholder='"Câu trích dẫn nguyên văn..."'
                rows={2}
                value={quote.text}
                onChange={e => onChange(index, { ...quote, text: e.target.value })}
            />

            <div className="quote-input-meta">
                <div className="form-group-inline">
                    <label className="form-label-sm">Trang</label>
                    <input
                        className="input input-sm"
                        type="number"
                        min="1"
                        placeholder="42"
                        value={quote.page ?? ''}
                        onChange={e => onChange(index, {
                            ...quote,
                            page: e.target.value ? parseInt(e.target.value) : undefined,
                        })}
                    />
                </div>
                <div className="form-group-inline" style={{ flex: 1 }}>
                    <label className="form-label-sm">Ghi chú</label>
                    <input
                        className="input input-sm"
                        placeholder="Ghi chú của bạn về câu này..."
                        value={quote.note ?? ''}
                        onChange={e => onChange(index, {
                            ...quote,
                            note: e.target.value || undefined,
                        })}
                    />
                </div>
            </div>
        </div>
    );
}
