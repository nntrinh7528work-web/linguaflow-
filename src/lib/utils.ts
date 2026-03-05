import { type ClassValue, clsx } from 'clsx';

/**
 * Utility to merge class names. Compatible with Tailwind CSS.
 */
export function cn(...inputs: ClassValue[]) {
    return clsx(inputs);
}

/**
 * Format a date to Vietnamese locale string.
 */
export function formatDateVN(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('vi-VN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
}

/**
 * Format time duration in minutes to a readable string.
 * Example: 125 → "2h 05m"
 */
export function formatDuration(minutes: number): string {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (h === 0) return `${m}m`;
    return `${h}h ${m.toString().padStart(2, '0')}m`;
}

/**
 * Get the language flag emoji.
 */
export function getLanguageFlag(language: 'japanese' | 'english'): string {
    return language === 'japanese' ? '🇯🇵' : '🇬🇧';
}

/**
 * Get the language accent color (CSS variable compatible).
 */
export function getLanguageColor(language: 'japanese' | 'english'): string {
    return language === 'japanese' ? '#6366F1' : '#10B981';
}

/**
 * Get today's date as YYYY-MM-DD string.
 */
export function getTodayDate(): string {
    return new Date().toISOString().split('T')[0];
}

/**
 * Get a date N days ago as ISO string.
 */
export function getDateDaysAgo(days: number): string {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date.toISOString();
}
