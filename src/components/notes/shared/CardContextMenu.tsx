'use client';

import { MoreHorizontal, Edit3, Copy, Move, Trash2, X } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface Props {
    onEdit: () => void;
    onCopy: () => void;
    onMove: () => void;
    onDelete: () => void;
}

export function CardContextMenu({ onEdit, onCopy, onMove, onDelete }: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    const MenuItem = ({ icon: Icon, label, onClick, color }: any) => (
        <button
            onClick={(e) => {
                e.stopPropagation();
                setIsOpen(false);
                onClick();
            }}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                width: '100%',
                padding: '10px 12px',
                background: 'none',
                border: 'none',
                color: color || 'var(--text-primary)',
                fontSize: 13,
                fontWeight: 500,
                cursor: 'pointer',
                borderRadius: 6,
                textAlign: 'left',
                transition: 'background 0.2s'
            }}
            className="menu-item-hover"
        >
            <Icon size={16} />
            <span>{label}</span>
        </button>
    );

    return (
        <div style={{ position: 'relative' }} ref={menuRef}>
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    setIsOpen(!isOpen);
                }}
                style={{
                    width: 32,
                    height: 32,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 8,
                    border: 'none',
                    background: isOpen ? 'var(--bg-tertiary)' : 'transparent',
                    color: 'var(--text-tertiary)',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                }}
                className="ctx-trigger"
            >
                <MoreHorizontal size={18} />
            </button>

            {isOpen && (
                <div
                    style={{
                        position: 'absolute',
                        top: 'calc(100% + 5px)',
                        right: 0,
                        width: 180,
                        background: '#1A1A1A',
                        border: '1px solid #2E2E2E',
                        borderRadius: 12,
                        boxShadow: '0 10px 25px -5px rgba(0,0,0,0.5)',
                        zIndex: 100,
                        padding: 4,
                        overflow: 'hidden',
                        animation: 'slideUp 0.15s ease-out'
                    }}
                >
                    <MenuItem icon={Edit3} label="Chỉnh sửa" onClick={onEdit} />
                    <MenuItem icon={Copy} label="Sao chép" onClick={onCopy} />
                    <MenuItem icon={Move} label="Di chuyển sang..." onClick={onMove} />
                    <div style={{ height: 1, background: '#2E2E2E', margin: '4px 8px' }} />
                    <MenuItem icon={Trash2} label="Xóa" onClick={onDelete} color="#EF4444" />
                </div>
            )}

            <style jsx>{`
        .menu-item-hover:hover {
          background: rgba(255, 255, 255, 0.05);
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(5px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
        </div>
    );
}
