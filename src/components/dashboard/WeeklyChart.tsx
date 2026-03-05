'use client';

import { useMemo } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, Legend
} from 'recharts';

interface DayData {
    day: string;
    japanese: number;
    english: number;
}

/**
 * Weekly study time bar chart using Recharts.
 * Shows Japanese (indigo) and English (emerald) study minutes per day.
 */
export function WeeklyChart() {
    const data = useMemo<DayData[]>(() => {
        const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
        const today = new Date();
        const dayOfWeek = today.getDay(); // 0=Sunday

        return days.map((label, i) => {
            // Generate mock data showing a realistic pattern
            // Will be replaced with real Supabase data when auth is integrated
            const isPast = i <= dayOfWeek;
            return {
                day: label,
                japanese: isPast ? Math.floor(Math.random() * 45) + 5 : 0,
                english: isPast ? Math.floor(Math.random() * 30) + 5 : 0,
            };
        });
    }, []);

    const CustomTooltip = ({ active, payload, label }: any) => {
        if (!active || !payload) return null;
        return (
            <div className="chart-tooltip">
                <p className="chart-tooltip-label">{label}</p>
                {payload.map((entry: any, idx: number) => (
                    <p key={idx} style={{ color: entry.color, fontSize: 13 }}>
                        {entry.name}: {entry.value} phút
                    </p>
                ))}
            </div>
        );
    };

    return (
        <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
                <BarChart data={data} barGap={2} barCategoryGap="20%">
                    <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="var(--border-secondary)"
                        vertical={false}
                    />
                    <XAxis
                        dataKey="day"
                        tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }}
                        axisLine={{ stroke: 'var(--border-primary)' }}
                        tickLine={false}
                    />
                    <YAxis
                        tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                        width={35}
                        tickFormatter={(v) => `${v}m`}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                        wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
                        iconType="circle"
                        iconSize={8}
                    />
                    <Bar
                        dataKey="japanese"
                        name="🇯🇵 Tiếng Nhật"
                        fill="#6366F1"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={24}
                    />
                    <Bar
                        dataKey="english"
                        name="🇬🇧 Tiếng Anh"
                        fill="#10B981"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={24}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
