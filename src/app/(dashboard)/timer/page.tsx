'use client';

import { useState, useEffect, useCallback, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
    Play, Pause, RotateCcw, SkipForward,
    Volume2, VolumeX, Minus, Plus
} from 'lucide-react';

type TimerStatus = 'idle' | 'running' | 'paused' | 'break' | 'break-running';
type Language = 'japanese' | 'english';

interface CompletedSession {
    id: string;
    language: Language;
    topic: string;
    startedAt: Date;
    duration: number;
}

function TimerContent() {
    const searchParams = useSearchParams();
    const initialLang = (searchParams.get('lang') as Language) || 'japanese';

    // ─── Configurable durations (minutes) ───
    const [workMinutes, setWorkMinutes] = useState(25);
    const [breakMinutes, setBreakMinutes] = useState(5);

    // ─── Timer state ───
    const [status, setStatus] = useState<TimerStatus>('idle');
    const [timeLeft, setTimeLeft] = useState(workMinutes * 60);
    const [language, setLanguage] = useState<Language>(initialLang);
    const [topic, setTopic] = useState('');
    const [soundEnabled, setSoundEnabled] = useState(true);
    const [pomodoroCount, setPomodoroCount] = useState(0);
    const [sessions, setSessions] = useState<CompletedSession[]>([]);

    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const startTimeRef = useRef<Date | null>(null);

    // Derived values
    const isBreak = status === 'break' || status === 'break-running';
    const totalSeconds = isBreak ? breakMinutes * 60 : workMinutes * 60;
    const progress = 1 - (timeLeft / totalSeconds);
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    // SVG ring
    const radius = 130;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference * (1 - progress);

    // ─── When work/break minutes change while idle, reset timer ───
    useEffect(() => {
        if (status === 'idle') {
            setTimeLeft(workMinutes * 60);
        }
    }, [workMinutes, status]);

    // Cleanup
    useEffect(() => {
        return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
    }, []);

    // ─── Play bell sound via Web Audio API ───
    const playSound = useCallback(() => {
        if (!soundEnabled) return;
        try {
            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.frequency.value = 800;
            osc.type = 'sine';
            gain.gain.setValueAtTime(0.3, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.5);
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + 1.5);
        } catch { }
    }, [soundEnabled]);

    // ─── Timer complete handler ───
    const handleTimerComplete = useCallback(() => {
        playSound();

        if (status === 'running') {
            const session: CompletedSession = {
                id: Date.now().toString(),
                language,
                topic: topic || 'Chung',
                startedAt: startTimeRef.current || new Date(),
                duration: workMinutes,
            };
            setSessions(prev => [session, ...prev]);
            setPomodoroCount(prev => prev + 1);
            setStatus('break');
            setTimeLeft(breakMinutes * 60);
        } else if (status === 'break-running') {
            setStatus('idle');
            setTimeLeft(workMinutes * 60);
        }
    }, [status, language, topic, workMinutes, breakMinutes, playSound]);

    // ─── Countdown logic ───
    useEffect(() => {
        if (status === 'running' || status === 'break-running') {
            intervalRef.current = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1) {
                        clearInterval(intervalRef.current!);
                        handleTimerComplete();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        } else {
            if (intervalRef.current) clearInterval(intervalRef.current);
        }
        return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
    }, [status, handleTimerComplete]);

    // ─── Controls ───
    const startTimer = () => {
        if (status === 'idle') {
            startTimeRef.current = new Date();
            setStatus('running');
        } else if (status === 'paused') {
            setStatus('running');
        } else if (status === 'break') {
            setStatus('break-running');
        }
    };

    const pauseTimer = () => {
        if (status === 'running') setStatus('paused');
        if (status === 'break-running') setStatus('break');
    };

    const resetTimer = () => {
        setStatus('idle');
        setTimeLeft(workMinutes * 60);
        startTimeRef.current = null;
    };

    const skipBreak = () => {
        if (isBreak) {
            setStatus('idle');
            setTimeLeft(workMinutes * 60);
        }
    };

    // ─── Duration adjusters ───
    const adjustWork = (delta: number) => {
        if (status !== 'idle') return;
        setWorkMinutes(prev => Math.max(1, Math.min(120, prev + delta)));
    };

    const adjustBreak = (delta: number) => {
        if (status !== 'idle') return;
        setBreakMinutes(prev => Math.max(1, Math.min(30, prev + delta)));
    };

    const ringColor = isBreak
        ? 'var(--accent-english)'
        : language === 'japanese'
            ? 'var(--accent-japanese)'
            : 'var(--accent-english)';

    return (
        <div className="timer-page">
            <div className="timer-container">
                {/* Language selector */}
                <div className="timer-lang-toggle">
                    <button
                        onClick={() => { if (status === 'idle') setLanguage('japanese'); }}
                        className={`timer-lang-btn ${language === 'japanese' ? 'timer-lang-btn-active-jp' : ''}`}
                        disabled={status !== 'idle'}
                    >
                        🇯🇵 Tiếng Nhật
                    </button>
                    <button
                        onClick={() => { if (status === 'idle') setLanguage('english'); }}
                        className={`timer-lang-btn ${language === 'english' ? 'timer-lang-btn-active-en' : ''}`}
                        disabled={status !== 'idle'}
                    >
                        🇬🇧 Tiếng Anh
                    </button>
                </div>

                {/* Topic input */}
                <div className="timer-topic">
                    <input
                        type="text"
                        className="input timer-topic-input"
                        placeholder="Chủ đề học hôm nay..."
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        disabled={status !== 'idle' && status !== 'paused'}
                    />
                </div>

                {/* ─── Duration Settings Panel ─── */}
                {status === 'idle' && (
                    <div className="timer-settings">
                        <div className="timer-setting-row">
                            <span className="timer-setting-label">🍅 Học</span>
                            <div className="timer-setting-controls">
                                <button onClick={() => adjustWork(-5)} className="timer-adj-btn" disabled={workMinutes <= 5}>
                                    <Minus size={14} />
                                </button>
                                <span className="timer-setting-value">{workMinutes} phút</span>
                                <button onClick={() => adjustWork(5)} className="timer-adj-btn" disabled={workMinutes >= 120}>
                                    <Plus size={14} />
                                </button>
                            </div>
                        </div>
                        <div className="timer-setting-row">
                            <span className="timer-setting-label">☕ Nghỉ</span>
                            <div className="timer-setting-controls">
                                <button onClick={() => adjustBreak(-1)} className="timer-adj-btn" disabled={breakMinutes <= 1}>
                                    <Minus size={14} />
                                </button>
                                <span className="timer-setting-value">{breakMinutes} phút</span>
                                <button onClick={() => adjustBreak(1)} className="timer-adj-btn" disabled={breakMinutes >= 30}>
                                    <Plus size={14} />
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Timer ring */}
                <div className="timer-ring-wrapper">
                    <svg className="timer-ring-svg" viewBox="0 0 300 300">
                        <circle
                            cx="150" cy="150" r={radius}
                            fill="none"
                            stroke="var(--border-primary)"
                            strokeWidth="6"
                        />
                        <circle
                            cx="150" cy="150" r={radius}
                            fill="none"
                            stroke={ringColor}
                            strokeWidth="6"
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            strokeDashoffset={strokeDashoffset}
                            transform="rotate(-90 150 150)"
                            style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                        />
                    </svg>
                    <div className="timer-ring-content">
                        <span className="timer-time">
                            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                        </span>
                        <span className="timer-label">
                            {isBreak ? '☕ Nghỉ giải lao' : status === 'running' ? '🍅 Đang học' : status === 'paused' ? '⏸️ Đã tạm dừng' : '🍅 Pomodoro'}
                        </span>
                        <span className="timer-pomodoro-count">
                            Phiên #{pomodoroCount + 1}
                        </span>
                    </div>
                </div>

                {/* Controls */}
                <div className="timer-controls">
                    {(status === 'idle' || status === 'paused' || status === 'break') ? (
                        <button onClick={startTimer} className="timer-btn timer-btn-start">
                            <Play size={24} />
                            <span>{status === 'idle' ? 'Bắt đầu' : status === 'break' ? 'Bắt đầu nghỉ' : 'Tiếp tục'}</span>
                        </button>
                    ) : (
                        <button onClick={pauseTimer} className="timer-btn timer-btn-pause">
                            <Pause size={24} />
                            <span>Tạm dừng</span>
                        </button>
                    )}

                    <button onClick={resetTimer} className="timer-btn timer-btn-secondary" title="Đặt lại">
                        <RotateCcw size={20} />
                    </button>

                    {isBreak && (
                        <button onClick={skipBreak} className="timer-btn timer-btn-secondary" title="Bỏ qua nghỉ">
                            <SkipForward size={20} />
                        </button>
                    )}

                    <button
                        onClick={() => setSoundEnabled(!soundEnabled)}
                        className="timer-btn timer-btn-secondary"
                        title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
                    >
                        {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
                    </button>
                </div>

                {/* Completed sessions */}
                {sessions.length > 0 && (
                    <div className="timer-sessions">
                        <h3 className="timer-sessions-title">📋 Phiên học hôm nay</h3>
                        <div className="timer-sessions-list">
                            {sessions.map((s) => (
                                <div key={s.id} className="timer-session-item">
                                    <span className="timer-session-lang">
                                        {s.language === 'japanese' ? '🇯🇵' : '🇬🇧'}
                                    </span>
                                    <span className="timer-session-topic">{s.topic}</span>
                                    <span className="timer-session-duration">{s.duration}m</span>
                                    <span className="timer-session-time">
                                        {s.startedAt.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function TimerPage() {
    return (
        <Suspense fallback={<div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>Đang tải...</div>}>
            <TimerContent />
        </Suspense>
    );
}
