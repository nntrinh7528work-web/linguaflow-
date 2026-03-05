'use client';

import { useState } from 'react';
import {
    Timer, BookOpen, TrendingUp, Calendar, RefreshCw,
    Flame
} from 'lucide-react';

import { WeeklyChart } from '@/components/dashboard/WeeklyChart';
import { StudyHeatmap } from '@/components/dashboard/StudyHeatmap';
import { TodaysIntentions } from '@/components/dashboard/TodaysIntentions';
import { ReadingReminderCard } from '@/components/dashboard/ReadingReminderCard';

/**
 * Dashboard home — Phase 4 full implementation.
 * Stats, weekly chart, heatmap, intentions, schedule, quick start.
 */
export default function DashboardPage() {
    const [currentStreak] = useState(0);

    // Mock stats — will be connected to Supabase in auth phase
    const stats = {
        todayStudyMinutes: 0,
        weekVocabCount: 0,
        monthSessions: 0,
        streak: currentStreak,
    };

    const formatStudyTime = (minutes: number) => {
        const h = Math.floor(minutes / 60);
        const m = minutes % 60;
        return `${h}h ${m.toString().padStart(2, '0')}m`;
    };

    return (
        <div className="dashboard-home">
            {/* Stats row */}
            <div className="stats-row">
                <div className="stat-card">
                    <div className="stat-icon stat-icon-japanese">
                        <Timer size={20} />
                    </div>
                    <div>
                        <p className="stat-value">{formatStudyTime(stats.todayStudyMinutes)}</p>
                        <p className="stat-label">Học hôm nay</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon stat-icon-english">
                        <BookOpen size={20} />
                    </div>
                    <div>
                        <p className="stat-value">{stats.weekVocabCount}</p>
                        <p className="stat-label">Từ vựng tuần này</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon stat-icon-info">
                        <TrendingUp size={20} />
                    </div>
                    <div>
                        <p className="stat-value">{stats.monthSessions}</p>
                        <p className="stat-label">Sessions tháng này</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon stat-icon-streak">
                        <Flame size={20} />
                    </div>
                    <div>
                        <p className="stat-value">{stats.streak} ngày</p>
                        <p className="stat-label">Streak liên tục</p>
                    </div>
                </div>
            </div>

            {/* Main grid */}
            <div className="dashboard-grid-3">
                {/* Left column — 2/3 */}
                <div className="dashboard-col-main">
                    {/* Weekly Study Chart */}
                    <div className="card animate-fade-in">
                        <div className="card-header">
                            <h3 className="card-title">📊 Hoạt động học tập</h3>
                            <span className="badge badge-japanese" style={{ marginLeft: 'auto' }}>Tuần này</span>
                        </div>
                        <WeeklyChart />
                    </div>

                    {/* Study Heatmap */}
                    <div className="card animate-fade-in" style={{ animationDelay: '50ms' }}>
                        <div className="card-header">
                            <h3 className="card-title">🔥 Hoạt động theo ngày</h3>
                        </div>
                        <StudyHeatmap />
                    </div>
                </div>

                {/* Right column — 1/3 */}
                <div className="dashboard-col-side">
                    {/* Reading reminder */}
                    <div className="animate-fade-in" style={{ animationDelay: '75ms' }}>
                        <ReadingReminderCard />
                    </div>

                    {/* Today's Intentions */}
                    <div className="animate-fade-in" style={{ animationDelay: '100ms' }}>
                        <TodaysIntentions />
                    </div>

                    {/* Quick Start */}
                    <div className="card animate-fade-in" style={{ animationDelay: '150ms' }}>
                        <div className="card-header">
                            <h3 className="card-title">🍅 Bắt đầu nhanh</h3>
                        </div>
                        <p className="card-description">
                            Bắt đầu phiên Pomodoro ngay lập tức
                        </p>
                        <div className="quick-start-buttons">
                            <a href="/timer?lang=japanese" className="btn btn-primary">
                                <span>🇯🇵</span> Tiếng Nhật
                            </a>
                            <a href="/timer?lang=english" className="btn btn-english">
                                <span>🇬🇧</span> Tiếng Anh
                            </a>
                        </div>
                    </div>

                    {/* Today's Schedule */}
                    <div className="card animate-fade-in" style={{ animationDelay: '200ms' }}>
                        <div className="card-header">
                            <Calendar size={18} className="card-header-icon" />
                            <h3 className="card-title">📅 Lịch học hôm nay</h3>
                        </div>
                        <div className="today-schedule-list">
                            <div className="schedule-empty">
                                <p>Chưa có lịch học nào</p>
                                <a href="/schedule" className="btn btn-secondary" style={{ marginTop: 12 }}>
                                    + Tạo lịch học
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* Daily AI Review */}
                    <div className="card animate-fade-in" style={{ animationDelay: '250ms' }}>
                        <div className="card-header">
                            <RefreshCw size={18} className="card-header-icon" />
                            <h3 className="card-title">📝 Tóm tắt hôm qua</h3>
                        </div>
                        <div className="card-empty-state">
                            <p>Chưa có dữ liệu ôn tập</p>
                            <small style={{ color: 'var(--text-tertiary)' }}>
                                Học ít nhất 1 session để nhận tóm tắt AI
                            </small>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
