'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
    activities: { [date: string]: { jp: boolean; en: boolean } };
    selectedDate: string; // YYYY-MM-DD
    onDateSelect: (date: string) => void;
}

export function MiniCalendar({ activities, selectedDate, onDateSelect }: Props) {
    const [currentMonth, setCurrentMonth] = useState(new Date(selectedDate));

    const monthNames = [
        "Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5", "Tháng 6",
        "Tháng 7", "Tháng 8", "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"
    ];

    const prevMonth = () => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
    };

    const nextMonth = () => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
    };

    const getDaysInMonth = (year: number, month: number) => {
        return new Date(year, month + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (year: number, month: number) => {
        let day = new Date(year, month, 1).getDay();
        return day === 0 ? 6 : day - 1; // Adjust so Monday is 0
    };

    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);

    const days = [];
    // Padding for first week
    for (let i = 0; i < firstDay; i++) {
        days.push(<div key={`empty-${i}`} style={{ width: 32, height: 32 }} />);
    }

    const today = new Date().toISOString().split('T')[0];

    for (let d = 1; d <= daysInMonth; d++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const isSelected = selectedDate === dateStr;
        const isToday = today === dateStr;
        const activity = activities[dateStr];

        days.push(
            <div
                key={d}
                onClick={() => onDateSelect(dateStr)}
                style={{
                    width: 32, height: 32, display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                    borderRadius: '50%', background: isSelected ? 'var(--text-primary)' : 'transparent',
                    color: isSelected ? 'var(--bg-primary)' : (isToday ? '#6366F1' : 'white'),
                    position: 'relative', transition: 'all 0.2s',
                    fontWeight: isSelected || isToday ? 700 : 400
                }}
            >
                <span style={{ fontSize: 13 }}>{d}</span>

                {/* Activity Dots */}
                {!isSelected && activity && (
                    <div style={{ display: 'flex', gap: 2, position: 'absolute', bottom: 2 }}>
                        {activity.jp && <div style={{ width: 3, height: 3, borderRadius: '50%', background: '#6366F1' }} />}
                        {activity.en && <div style={{ width: 3, height: 3, borderRadius: '50%', background: '#10B981' }} />}
                    </div>
                )}
            </div>
        );
    }

    return (
        <div style={{ background: '#1A1A1A', borderRadius: 16, border: '1px solid #2E2E2E', padding: 16, width: '100%', maxWidth: 300 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <span style={{ fontSize: 14, fontWeight: 700 }}>{monthNames[month]} · {year}</span>
                <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={prevMonth} style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', display: 'flex' }}><ChevronLeft size={18} /></button>
                    <button onClick={nextMonth} style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', display: 'flex' }}><ChevronRight size={18} /></button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, textAlign: 'center' }}>
                {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(d => (
                    <div key={d} style={{ fontSize: 11, fontWeight: 700, color: '#666', marginBottom: 8 }}>{d}</div>
                ))}
                {days}
            </div>
        </div>
    );
}
