'use client';

import { Sparkles, Loader2, Check, AlertCircle } from 'lucide-react';
import { useState, useEffect } from 'react';

export type AIStatus = 'idle' | 'loading' | 'success' | 'error';

interface Props {
    status: AIStatus;
    onClick: () => void;
    language: 'japanese' | 'english';
}

export function AIFillButton({ status, onClick, language }: Props) {
    const [displayText, setDisplayText] = useState('AI điền hộ');

    const activeColor = language === 'japanese' ? '#6366F1' : '#10B981';
    const bgColor = language === 'japanese' ? 'rgba(99, 102, 241, 0.1)' : 'rgba(16, 185, 129, 0.1)';

    useEffect(() => {
        switch (status) {
            case 'idle':
                setDisplayText('AI điền hộ');
                break;
            case 'loading':
                setDisplayText('Đang điền...');
                break;
            case 'success':
                setDisplayText('Đã điền xong');
                break;
            case 'error':
                setDisplayText('Thử lại');
                break;
        }
    }, [status]);

    return (
        <button
            onClick={(e) => {
                e.preventDefault();
                if (status !== 'loading') onClick();
            }}
            disabled={status === 'loading'}
            className={`ai-fill-btn ${status === 'loading' ? 'shimmer' : ''}`}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 16px',
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 600,
                border: `1px solid ${activeColor}`,
                background: bgColor,
                color: activeColor,
                cursor: status === 'loading' ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s ease',
                width: 'fit-content',
                position: 'relative',
                overflow: 'hidden'
            }}
        >
            {status === 'idle' && <Sparkles size={16} />}
            {status === 'loading' && <Loader2 size={16} className="animate-spin" />}
            {status === 'success' && <Check size={16} />}
            {status === 'error' && <AlertCircle size={16} />}

            <span>{status === 'success' ? '✅ ' : (status === 'idle' ? '✨ ' : '')}{displayText}</span>

            <style jsx>{`
        .shimmer::after {
          content: "";
          position: absolute;
          top: 0;
          left: -100%;
          width: 50%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.2),
            transparent
          );
          animation: shimmer 1.5s infinite;
        }
        @keyframes shimmer {
          100% {
            left: 200%;
          }
        }
      `}</style>
        </button>
    );
}
