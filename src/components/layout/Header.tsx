'use client';

import { useState, useEffect } from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from '@/components/providers/ThemeProvider';
import { formatDateVN } from '@/lib/utils';

/**
 * Top header bar with greeting, date, and theme toggle.
 */
export function Header() {
    const { theme, setTheme } = useTheme();
    const [dateStr, setDateStr] = useState('');

    // Render date only on client to avoid hydration mismatch
    useEffect(() => {
        setDateStr(formatDateVN(new Date()));
    }, []);

    const themeOptions = [
        { value: 'light' as const, icon: <Sun size={14} />, label: 'Sáng' },
        { value: 'dark' as const, icon: <Moon size={14} />, label: 'Tối' },
        { value: 'system' as const, icon: <Monitor size={14} />, label: 'Hệ thống' },
    ];

    return (
        <header className="app-header">
            <div className="header-left">
                <h1 className="header-greeting">
                    Xin chào! 👋
                </h1>
                {dateStr && <p className="header-date">{dateStr}</p>}
            </div>

            <div className="header-right">
                {/* Theme toggle group */}
                <div className="theme-toggle-group">
                    {themeOptions.map((opt) => (
                        <button
                            key={opt.value}
                            onClick={() => setTheme(opt.value)}
                            className={`theme-toggle-btn ${theme === opt.value ? 'theme-toggle-btn-active' : ''}`}
                            title={opt.label}
                            aria-label={`Chế độ ${opt.label}`}
                        >
                            {opt.icon}
                        </button>
                    ))}
                </div>

                {/* User avatar placeholder */}
                <div className="header-avatar">
                    <span>U</span>
                </div>
            </div>
        </header>
    );
}
