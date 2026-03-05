'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, X, Check, Target } from 'lucide-react';

interface Intention {
    text: string;
    completed: boolean;
}

/**
 * Today's Intentions card — daily goals checklist.
 * Currently uses localStorage; will connect to Supabase daily_intentions table with auth.
 */
export function TodaysIntentions() {
    const [intentions, setIntentions] = useState<Intention[]>([]);
    const [newText, setNewText] = useState('');
    const [loaded, setLoaded] = useState(false);

    const todayKey = new Date().toISOString().split('T')[0];
    const storageKey = `linguaflow-intentions-${todayKey}`;

    // Load from localStorage
    useEffect(() => {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
            try {
                setIntentions(JSON.parse(saved));
            } catch { }
        }
        setLoaded(true);
    }, [storageKey]);

    // Save to localStorage
    useEffect(() => {
        if (loaded) {
            localStorage.setItem(storageKey, JSON.stringify(intentions));
        }
    }, [intentions, loaded, storageKey]);

    const addIntention = useCallback(() => {
        if (newText.trim()) {
            setIntentions(prev => [...prev, { text: newText.trim(), completed: false }]);
            setNewText('');
        }
    }, [newText]);

    const toggleIntention = useCallback((index: number) => {
        setIntentions(prev => prev.map((item, i) =>
            i === index ? { ...item, completed: !item.completed } : item
        ));
    }, []);

    const removeIntention = useCallback((index: number) => {
        setIntentions(prev => prev.filter((_, i) => i !== index));
    }, []);

    const completedCount = intentions.filter(i => i.completed).length;
    const progress = intentions.length > 0
        ? Math.round((completedCount / intentions.length) * 100)
        : 0;

    return (
        <div className="card intentions-card">
            <div className="card-header">
                <Target size={18} className="card-header-icon" style={{ color: 'var(--accent-japanese)' }} />
                <h3 className="card-title">🎯 Mục tiêu hôm nay</h3>
                {intentions.length > 0 && (
                    <span className="intentions-progress">{completedCount}/{intentions.length}</span>
                )}
            </div>

            {/* Progress bar */}
            {intentions.length > 0 && (
                <div className="intentions-progress-bar">
                    <div
                        className="intentions-progress-fill"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            )}

            {/* Intentions list */}
            {loaded && (
                <div className="intentions-list">
                    {intentions.length === 0 ? (
                        <p className="intentions-empty">
                            Thêm mục tiêu cho hôm nay để theo dõi tiến trình học tập
                        </p>
                    ) : (
                        intentions.map((item, index) => (
                            <div
                                key={index}
                                className={`intention-item ${item.completed ? 'intention-completed' : ''}`}
                            >
                                <button
                                    onClick={() => toggleIntention(index)}
                                    className={`intention-checkbox ${item.completed ? 'intention-checkbox-checked' : ''}`}
                                >
                                    {item.completed && <Check size={12} />}
                                </button>
                                <span className="intention-text">{item.text}</span>
                                <button
                                    onClick={() => removeIntention(index)}
                                    className="intention-remove"
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* Add form */}
            <form
                className="intention-form"
                onSubmit={(e) => { e.preventDefault(); addIntention(); }}
            >
                <input
                    type="text"
                    className="input"
                    placeholder="Thêm mục tiêu..."
                    value={newText}
                    onChange={(e) => setNewText(e.target.value)}
                />
                <button
                    type="submit"
                    disabled={!newText.trim()}
                    className="btn btn-primary intention-add-btn"
                >
                    <Plus size={16} />
                </button>
            </form>
        </div>
    );
}
