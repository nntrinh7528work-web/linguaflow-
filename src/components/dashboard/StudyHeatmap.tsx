'use client';

import { useMemo } from 'react';

/**
 * GitHub-style study activity heatmap.
 * Shows last 12 weeks of study activity.
 */
export function StudyHeatmap() {
    const { weeks, months } = useMemo(() => {
        const today = new Date();
        const totalDays = 84; // 12 weeks
        const days: { date: Date; count: number; dateStr: string }[] = [];

        for (let i = totalDays - 1; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(d.getDate() - i);
            // Mock data — will be replaced with real session counts
            const isPast = d <= today;
            const count = isPast ? Math.floor(Math.random() * 5) : 0;
            days.push({
                date: d,
                count,
                dateStr: d.toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric' }),
            });
        }

        // Group into weeks
        const weekGroups: typeof days[] = [];
        for (let i = 0; i < days.length; i += 7) {
            weekGroups.push(days.slice(i, i + 7));
        }

        // Extract month labels
        const monthLabels: { label: string; col: number }[] = [];
        let lastMonth = -1;
        weekGroups.forEach((week, wi) => {
            const firstDay = week[0].date;
            const month = firstDay.getMonth();
            if (month !== lastMonth) {
                monthLabels.push({
                    label: firstDay.toLocaleDateString('vi-VN', { month: 'short' }),
                    col: wi,
                });
                lastMonth = month;
            }
        });

        return { weeks: weekGroups, months: monthLabels };
    }, []);

    const getColor = (count: number) => {
        if (count === 0) return 'var(--bg-tertiary)';
        if (count === 1) return 'rgba(99, 102, 241, 0.2)';
        if (count === 2) return 'rgba(99, 102, 241, 0.4)';
        if (count === 3) return 'rgba(99, 102, 241, 0.6)';
        return 'rgba(99, 102, 241, 0.85)';
    };

    const dayLabels = ['', 'T2', '', 'T4', '', 'T6', ''];

    return (
        <div className="heatmap-container">
            {/* Day labels */}
            <div className="heatmap-day-labels">
                {dayLabels.map((label, i) => (
                    <span key={i} className="heatmap-day-label">{label}</span>
                ))}
            </div>

            {/* Grid */}
            <div className="heatmap-grid-wrapper">
                {/* Month labels */}
                <div className="heatmap-month-row">
                    {months.map((m, i) => (
                        <span
                            key={i}
                            className="heatmap-month-label"
                            style={{ gridColumn: m.col + 1 }}
                        >
                            {m.label}
                        </span>
                    ))}
                </div>

                {/* Heatmap cells */}
                <div className="heatmap-grid" style={{ gridTemplateColumns: `repeat(${weeks.length}, 1fr)` }}>
                    {weeks.map((week, wi) =>
                        week.map((day, di) => (
                            <div
                                key={`${wi}-${di}`}
                                className="heatmap-cell"
                                style={{ backgroundColor: getColor(day.count) }}
                                title={`${day.dateStr}: ${day.count} sessions`}
                            />
                        ))
                    )}
                </div>
            </div>

            {/* Legend */}
            <div className="heatmap-legend">
                <span className="heatmap-legend-label">Ít</span>
                {[0, 1, 2, 3, 4].map((level) => (
                    <div
                        key={level}
                        className="heatmap-legend-cell"
                        style={{ backgroundColor: getColor(level) }}
                    />
                ))}
                <span className="heatmap-legend-label">Nhiều</span>
            </div>
        </div>
    );
}
