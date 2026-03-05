'use client';

import { useState, useEffect } from 'react';
import { useTheme } from '@/components/providers/ThemeProvider';
import {
    User, Timer, Globe, Moon, Sun, Monitor,
    Download, Trash2, Save
} from 'lucide-react';

/**
 * Settings page — Profile, Pomodoro config, Language,
 * Theme, Notifications, Data export/clear.
 */
export default function SettingsPage() {
    const { theme, setTheme } = useTheme();

    const [workMinutes, setWorkMinutes] = useState(25);
    const [breakMinutes, setBreakMinutes] = useState(5);
    const [longBreakMinutes, setLongBreakMinutes] = useState(15);
    const [defaultLang, setDefaultLang] = useState('japanese');
    const [profileName, setProfileName] = useState('');
    const [saved, setSaved] = useState(false);

    // Load settings
    useEffect(() => {
        const settings = localStorage.getItem('linguaflow-settings');
        if (settings) {
            try {
                const s = JSON.parse(settings);
                if (s.workMinutes) setWorkMinutes(s.workMinutes);
                if (s.breakMinutes) setBreakMinutes(s.breakMinutes);
                if (s.longBreakMinutes) setLongBreakMinutes(s.longBreakMinutes);
                if (s.defaultLang) setDefaultLang(s.defaultLang);
                if (s.profileName) setProfileName(s.profileName);
            } catch { }
        }
    }, []);

    const saveSettings = () => {
        const settings = { workMinutes, breakMinutes, longBreakMinutes, defaultLang, profileName };
        localStorage.setItem('linguaflow-settings', JSON.stringify(settings));
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const exportData = () => {
        const data: Record<string, unknown> = {};
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key?.startsWith('linguaflow-')) {
                try { data[key] = JSON.parse(localStorage.getItem(key) || '{}'); } catch {
                    data[key] = localStorage.getItem(key);
                }
            }
        }
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `linguaflow-export-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const clearAllData = () => {
        if (confirm('Bạn có chắc chắn muốn xóa tất cả dữ liệu? Hành động này không thể hoàn tác.')) {
            const keys: string[] = [];
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key?.startsWith('linguaflow-')) keys.push(key);
            }
            keys.forEach(k => localStorage.removeItem(k));
            window.location.reload();
        }
    };

    return (
        <div className="settings-page">
            <h2 className="settings-title">⚙️ Cài đặt</h2>

            {/* Profile */}
            <div className="settings-section card">
                <div className="settings-section-header">
                    <User size={18} /> <h3>Hồ sơ</h3>
                </div>
                <div className="settings-row">
                    <label className="settings-label">Tên hiển thị</label>
                    <input
                        className="input settings-input"
                        placeholder="Nhập tên của bạn..."
                        value={profileName}
                        onChange={e => setProfileName(e.target.value)}
                    />
                </div>
            </div>

            {/* Pomodoro */}
            <div className="settings-section card">
                <div className="settings-section-header">
                    <Timer size={18} /> <h3>Pomodoro</h3>
                </div>
                <div className="settings-row">
                    <label className="settings-label">Thời gian học (phút)</label>
                    <input
                        type="number"
                        className="input settings-input-sm"
                        min={1} max={120}
                        value={workMinutes}
                        onChange={e => setWorkMinutes(Number(e.target.value))}
                    />
                </div>
                <div className="settings-row">
                    <label className="settings-label">Thời gian nghỉ ngắn (phút)</label>
                    <input
                        type="number"
                        className="input settings-input-sm"
                        min={1} max={30}
                        value={breakMinutes}
                        onChange={e => setBreakMinutes(Number(e.target.value))}
                    />
                </div>
                <div className="settings-row">
                    <label className="settings-label">Thời gian nghỉ dài (phút)</label>
                    <input
                        type="number"
                        className="input settings-input-sm"
                        min={1} max={60}
                        value={longBreakMinutes}
                        onChange={e => setLongBreakMinutes(Number(e.target.value))}
                    />
                </div>
            </div>

            {/* Language */}
            <div className="settings-section card">
                <div className="settings-section-header">
                    <Globe size={18} /> <h3>Ngôn ngữ mặc định</h3>
                </div>
                <div className="settings-row">
                    <label className="settings-label">Ngôn ngữ cho Quick Start</label>
                    <select
                        className="input settings-input-sm"
                        value={defaultLang}
                        onChange={e => setDefaultLang(e.target.value)}
                    >
                        <option value="japanese">🇯🇵 Tiếng Nhật</option>
                        <option value="english">🇬🇧 Tiếng Anh</option>
                    </select>
                </div>
            </div>

            {/* Theme */}
            <div className="settings-section card">
                <div className="settings-section-header">
                    <Moon size={18} /> <h3>Giao diện</h3>
                </div>
                <div className="settings-theme-options">
                    <button
                        onClick={() => setTheme('light')}
                        className={`settings-theme-btn ${theme === 'light' ? 'settings-theme-btn-active' : ''}`}
                    >
                        <Sun size={18} />
                        <span>Sáng</span>
                    </button>
                    <button
                        onClick={() => setTheme('dark')}
                        className={`settings-theme-btn ${theme === 'dark' ? 'settings-theme-btn-active' : ''}`}
                    >
                        <Moon size={18} />
                        <span>Tối</span>
                    </button>
                    <button
                        onClick={() => setTheme('system')}
                        className={`settings-theme-btn ${theme === 'system' ? 'settings-theme-btn-active' : ''}`}
                    >
                        <Monitor size={18} />
                        <span>Hệ thống</span>
                    </button>
                </div>
            </div>

            {/* Data */}
            <div className="settings-section card">
                <div className="settings-section-header">
                    <Download size={18} /> <h3>Dữ liệu</h3>
                </div>
                <div className="settings-row">
                    <div>
                        <label className="settings-label">Xuất dữ liệu</label>
                        <p className="settings-description">Tải xuống tất cả dữ liệu dưới dạng JSON</p>
                    </div>
                    <button onClick={exportData} className="btn btn-secondary">
                        <Download size={14} /> Xuất
                    </button>
                </div>
                <div className="settings-row settings-row-danger">
                    <div>
                        <label className="settings-label">Xóa dữ liệu</label>
                        <p className="settings-description">Xóa tất cả dữ liệu. Không thể hoàn tác!</p>
                    </div>
                    <button onClick={clearAllData} className="btn btn-danger">
                        <Trash2 size={14} /> Xóa tất cả
                    </button>
                </div>
            </div>

            {/* Save button */}
            <div className="settings-save-row">
                <button onClick={saveSettings} className="btn btn-primary settings-save-btn">
                    <Save size={16} />
                    {saved ? '✅ Đã lưu!' : 'Lưu cài đặt'}
                </button>
            </div>
        </div>
    );
}
