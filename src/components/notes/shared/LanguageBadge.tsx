export type Language = 'japanese' | 'english';

interface LanguageBadgeProps {
    language: Language;
    className?: string;
}

export function LanguageBadge({ language, className = '' }: LanguageBadgeProps) {
    if (language === 'japanese') {
        return (
            <span className={`badge-jp ${className}`}>
                [JP]
            </span>
        );
    }

    return (
        <span className={`badge-eng ${className}`}>
            [ENG]
        </span>
    );
}
