interface JLPTBadgeProps {
    level: 'N1' | 'N2' | 'N3' | 'N4' | 'N5' | 'none' | string;
    className?: string;
}

export function JLPTBadge({ level, className = '' }: JLPTBadgeProps) {
    if (!level || level === 'none') return null;

    // Specific styling for each JLPT level
    let color = '#9CA3AF'; // Gray if unknown

    switch (level.toUpperCase()) {
        case 'N1': color = '#EF4444'; break; // Red for top level
        case 'N2': color = '#F97316'; break; // Orange
        case 'N3': color = '#F59E0B'; break; // Amber
        case 'N4': color = '#10B981'; break; // Emerald
        case 'N5': color = '#3B82F6'; break; // Blue
    }

    return (
        <span
            className={`badge-jlpt ${className}`}
            style={{
                backgroundColor: `${color}15`,
                color: color,
                border: `1px solid ${color}30`,
                padding: '2px 8px',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: 600,
                letterSpacing: '0.02em',
            }}
        >
            [{level.toUpperCase()}]
        </span>
    );
}
