export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

interface DifficultyBadgeProps {
    level: DifficultyLevel;
    className?: string;
}

const levelMap = {
    beginner: { label: '[Sơ cấp]', color: '#3B82F6' },       // blue-500
    intermediate: { label: '[Trung cấp]', color: '#F59E0B' }, // amber-500
    advanced: { label: '[Cao cấp]', color: '#EF4444' }      // red-500
};

export function DifficultyBadge({ level, className = '' }: DifficultyBadgeProps) {
    const data = levelMap[level] || levelMap.beginner;

    return (
        <span
            className={`badge-difficulty ${className}`}
            style={{
                backgroundColor: `${data.color}20`, // 20% opacity background
                color: data.color,
                padding: '2px 8px',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: 600,
                letterSpacing: '0.02em',
                border: `1px solid ${data.color}40`,
            }}
        >
            {data.label}
        </span>
    );
}
