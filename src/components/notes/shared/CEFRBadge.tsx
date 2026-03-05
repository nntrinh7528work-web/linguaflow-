interface CEFRBadgeProps {
    level: string; // e.g., 'A1', 'B2', 'C1', 'C2'
    className?: string;
}

export function CEFRBadge({ level, className = '' }: CEFRBadgeProps) {
    if (!level) return null;

    // Basic colors for European Framework levels
    let color = '#9CA3AF'; // fallback
    const char = level.charAt(0).toUpperCase();

    switch (char) {
        case 'C': color = '#8B5CF6'; break; // Violet for advanced
        case 'B': color = '#EC4899'; break; // Pink for intermediate
        case 'A': color = '#14B8A6'; break; // Teal for beginner
    }

    return (
        <span
            className={`badge-cefr ${className}`}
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
