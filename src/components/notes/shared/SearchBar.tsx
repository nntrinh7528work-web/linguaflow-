import { Search, X } from 'lucide-react';

interface SearchBarProps {
    value: string;
    onChange: (val: string) => void;
    placeholder?: string;
    className?: string;
}

export function SearchBar({ value, onChange, placeholder = 'Tìm kiếm...', className = '' }: SearchBarProps) {
    return (
        <div className={`notes-search ${className}`} style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={16} style={{ position: 'absolute', left: 12, color: 'var(--text-secondary)' }} />
            <input
                type="text"
                className="input"
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                style={{ paddingLeft: 36, paddingRight: value ? 36 : 12, width: '100%' }}
            />
            {value && (
                <button
                    onClick={() => onChange('')}
                    style={{
                        position: 'absolute', right: 8, background: 'none', border: 'none',
                        color: 'var(--text-secondary)', cursor: 'pointer', padding: 4
                    }}
                    title="Xóa tìm kiếm"
                >
                    <X size={14} />
                </button>
            )}
        </div>
    );
}
