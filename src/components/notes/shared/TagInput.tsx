'use client';

import { X } from 'lucide-react';
import { useState } from 'react';

interface Props {
    tags: string[];
    onChange: (tags: string[]) => void;
    placeholder?: string;
}

export function TagInput({ tags, onChange, placeholder = 'Nhấn Enter để thêm tag...' }: Props) {
    const [inputValue, setInputValue] = useState('');

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const val = inputValue.trim();
            if (val && !tags.includes(val)) {
                onChange([...tags, val]);
                setInputValue('');
            }
        } else if (e.key === 'Backspace' && !inputValue && tags.length > 0) {
            onChange(tags.slice(0, -1));
        }
    };

    const removeTag = (tagToRemove: string) => {
        onChange(tags.filter(tag => tag !== tagToRemove));
    };

    return (
        <div
            className="tag-input-container"
            style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 8,
                padding: '8px 12px',
                background: '#111',
                border: '1px solid #2E2E2E',
                borderRadius: 10,
                minHeight: 44,
                alignItems: 'center'
            }}
        >
            {tags.map(tag => (
                <span
                    key={tag}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '4px 8px',
                        background: 'rgba(99, 102, 241, 0.1)',
                        color: '#6366F1',
                        borderRadius: 6,
                        fontSize: 12,
                        fontWeight: 600
                    }}
                >
                    {tag}
                    <button
                        onClick={() => removeTag(tag)}
                        style={{ background: 'none', border: 'none', color: '#6366F1', padding: 0, cursor: 'pointer', display: 'flex' }}
                    >
                        <X size={12} />
                    </button>
                </span>
            ))}
            <input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={tags.length === 0 ? placeholder : ''}
                style={{
                    flex: 1,
                    background: 'none',
                    border: 'none',
                    color: 'white',
                    fontSize: 13,
                    outline: 'none',
                    minWidth: 120
                }}
            />
        </div>
    );
}
