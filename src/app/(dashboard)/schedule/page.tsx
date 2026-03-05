'use client';

import { useState, useEffect, useMemo } from 'react';
import {
    ChevronLeft, ChevronRight, Plus, X, Trash2
} from 'lucide-react';

type Language = 'japanese' | 'english';
type ScheduleStatus = 'pending' | 'completed' | 'partial' | 'missed';

interface ScheduleItem {
    id: string;
    date: string; // YYYY-MM-DD
    startTime: string;
    endTime: string;
    language: Language;
    topic: string;
    goal: string;
    status: ScheduleStatus;
}

/**
 * Weekly schedule calendar with colored blocks.
 * Indigo = Japanese, Emerald = English.
 */
export default function SchedulePage() {
    const [weekOffset, setWeekOffset] = useState(0);
    const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [selectedDate, setSelectedDate] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);

    const [form, setForm] = useState({
        startTime: '09:00',
        endTime: '10:00',
        language: 'japanese' as Language,
        topic: '',
        goal: '',
    });

    // Load schedules
    useEffect(() => {
        const saved = localStorage.getItem('linguaflow-schedules');
        if (saved) {
            try { setSchedules(JSON.parse(saved)); } catch { }
        }
    }, []);

    const saveSchedules = (items: ScheduleItem[]) => {
        setSchedules(items);
        localStorage.setItem('linguaflow-schedules', JSON.stringify(items));
    };

    // Generate week days
    const weekDays = useMemo(() => {
        const today = new Date();
        const monday = new Date(today);
        const day = today.getDay();
        const diff = day === 0 ? -6 : 1 - day;
        monday.setDate(today.getDate() + diff + weekOffset * 7);

        return Array.from({ length: 7 }, (_, i) => {
            const d = new Date(monday);
            d.setDate(monday.getDate() + i);
            return {
                date: d,
                dateStr: d.toISOString().split('T')[0],
                dayName: d.toLocaleDateString('vi-VN', { weekday: 'short' }),
                dayNum: d.getDate(),
                isToday: d.toDateString() === today.toDateString(),
                month: d.toLocaleDateString('vi-VN', { month: 'short' }),
            };
        });
    }, [weekOffset]);

    const weekLabel = useMemo(() => {
        const first = weekDays[0];
        const last = weekDays[6];
        return `${first.date.toLocaleDateString('vi-VN', { day: 'numeric', month: 'short' })} — ${last.date.toLocaleDateString('vi-VN', { day: 'numeric', month: 'short', year: 'numeric' })}`;
    }, [weekDays]);

    // CRUD
    const openNewForm = (dateStr: string) => {
        setSelectedDate(dateStr);
        setEditingId(null);
        setForm({ startTime: '09:00', endTime: '10:00', language: 'japanese', topic: '', goal: '' });
        setShowForm(true);
    };

    const openEditForm = (item: ScheduleItem) => {
        setSelectedDate(item.date);
        setEditingId(item.id);
        setForm({
            startTime: item.startTime,
            endTime: item.endTime,
            language: item.language,
            topic: item.topic,
            goal: item.goal,
        });
        setShowForm(true);
    };

    const saveForm = () => {
        if (!form.topic.trim()) return;

        if (editingId) {
            const updated = schedules.map(s =>
                s.id === editingId ? { ...s, ...form, date: selectedDate } : s
            );
            saveSchedules(updated);
        } else {
            const newItem: ScheduleItem = {
                id: Date.now().toString(),
                date: selectedDate,
                ...form,
                status: 'pending',
            };
            saveSchedules([...schedules, newItem]);
        }
        setShowForm(false);
    };

    const deleteSchedule = (id: string) => {
        saveSchedules(schedules.filter(s => s.id !== id));
    };

    const toggleStatus = (id: string) => {
        const statusOrder: ScheduleStatus[] = ['pending', 'completed', 'partial', 'missed'];
        const updated = schedules.map(s => {
            if (s.id === id) {
                const idx = statusOrder.indexOf(s.status);
                return { ...s, status: statusOrder[(idx + 1) % statusOrder.length] };
            }
            return s;
        });
        saveSchedules(updated);
    };

    const getStatusBadge = (status: ScheduleStatus) => {
        const map: Record<string, { label: string; cls: string }> = {
            pending: { label: 'Chờ', cls: 'badge-warning' },
            completed: { label: 'Xong', cls: 'badge-success' },
            partial: { label: 'Một phần', cls: 'badge-japanese' },
            missed: { label: 'Bỏ lỡ', cls: 'badge-error' },
        };
        return map[status];
    };

    return (
        <div className="schedule-page">
            {/* Week navigation */}
            <div className="schedule-nav">
                <button onClick={() => setWeekOffset(prev => prev - 1)} className="schedule-nav-btn">
                    <ChevronLeft size={18} />
                </button>
                <div className="schedule-nav-label">
                    <span className="schedule-week-label">{weekLabel}</span>
                    {weekOffset !== 0 && (
                        <button onClick={() => setWeekOffset(0)} className="schedule-today-btn">
                            Hôm nay
                        </button>
                    )}
                </div>
                <button onClick={() => setWeekOffset(prev => prev + 1)} className="schedule-nav-btn">
                    <ChevronRight size={18} />
                </button>
            </div>

            {/* Week grid */}
            <div className="schedule-grid">
                {weekDays.map(day => {
                    const daySchedules = schedules
                        .filter(s => s.date === day.dateStr)
                        .sort((a, b) => a.startTime.localeCompare(b.startTime));

                    return (
                        <div
                            key={day.dateStr}
                            className={`schedule-day ${day.isToday ? 'schedule-day-today' : ''}`}
                        >
                            <div className="schedule-day-header">
                                <span className="schedule-day-name">{day.dayName}</span>
                                <span className={`schedule-day-num ${day.isToday ? 'schedule-day-num-today' : ''}`}>
                                    {day.dayNum}
                                </span>
                            </div>

                            <div className="schedule-day-events">
                                {daySchedules.map(item => {
                                    const badge = getStatusBadge(item.status);
                                    return (
                                        <div
                                            key={item.id}
                                            className={`schedule-event ${item.language === 'japanese' ? 'schedule-event-jp' : 'schedule-event-en'}`}
                                            onClick={() => openEditForm(item)}
                                        >
                                            <div className="schedule-event-time">
                                                {item.startTime} - {item.endTime}
                                            </div>
                                            <div className="schedule-event-topic">{item.topic}</div>
                                            <div className="schedule-event-footer">
                                                <span className={`badge ${badge.cls}`} onClick={(e) => { e.stopPropagation(); toggleStatus(item.id); }} style={{ cursor: 'pointer' }}>
                                                    {badge.label}
                                                </span>
                                                <button
                                                    className="schedule-event-delete"
                                                    onClick={(e) => { e.stopPropagation(); deleteSchedule(item.id); }}
                                                >
                                                    <Trash2 size={12} />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}

                                <button
                                    className="schedule-add-btn"
                                    onClick={() => openNewForm(day.dateStr)}
                                >
                                    <Plus size={14} /> Thêm
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Add/Edit modal */}
            {showForm && (
                <div className="modal-overlay" onClick={() => setShowForm(false)}>
                    <div className="modal-content card" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>{editingId ? '✏️ Sửa lịch học' : '➕ Tạo lịch học mới'}</h3>
                            <button onClick={() => setShowForm(false)} className="modal-close">
                                <X size={18} />
                            </button>
                        </div>

                        <p className="modal-date-label">
                            📅 {new Date(selectedDate + 'T00:00').toLocaleDateString('vi-VN', {
                                weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
                            })}
                        </p>

                        <div className="notes-form-grid">
                            <div className="notes-form-group">
                                <label>Giờ bắt đầu</label>
                                <input type="time" className="input" value={form.startTime} onChange={e => setForm({ ...form, startTime: e.target.value })} />
                            </div>
                            <div className="notes-form-group">
                                <label>Giờ kết thúc</label>
                                <input type="time" className="input" value={form.endTime} onChange={e => setForm({ ...form, endTime: e.target.value })} />
                            </div>
                            <div className="notes-form-group">
                                <label>Ngôn ngữ</label>
                                <select className="input" value={form.language} onChange={e => setForm({ ...form, language: e.target.value as Language })}>
                                    <option value="japanese">🇯🇵 Tiếng Nhật</option>
                                    <option value="english">🇬🇧 Tiếng Anh</option>
                                </select>
                            </div>
                            <div className="notes-form-group">
                                <label>Chủ đề *</label>
                                <input className="input" placeholder="Ví dụ: Kanji N3" value={form.topic} onChange={e => setForm({ ...form, topic: e.target.value })} />
                            </div>
                            <div className="notes-form-group notes-form-full">
                                <label>Mục tiêu</label>
                                <input className="input" placeholder="Mục tiêu cho buổi học..." value={form.goal} onChange={e => setForm({ ...form, goal: e.target.value })} />
                            </div>
                        </div>

                        <div className="notes-form-actions">
                            <button onClick={() => setShowForm(false)} className="btn btn-secondary">Hủy</button>
                            <button onClick={saveForm} className="btn btn-primary" disabled={!form.topic.trim()}>
                                {editingId ? 'Cập nhật' : 'Tạo lịch'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
