import { FilePlus } from 'lucide-react';

interface EmptyStateProps {
    title: string;
    description: string;
    icon?: React.ReactNode;
    actionText?: string;
    onAction?: () => void;
}

export function EmptyState({
    title,
    description,
    icon = <FilePlus size={48} />,
    actionText,
    onAction
}: EmptyStateProps) {
    return (
        <div
            className="notes-empty-state"
            style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                justifyContent: 'center', padding: '64px 24px',
                textAlign: 'center', color: 'var(--text-secondary)'
            }}
        >
            <div
                style={{
                    marginBottom: 16, color: 'var(--border)',
                    animation: 'fade-in 0.5s ease-out',
                }}
            >
                {icon}
            </div>
            <h3 style={{ margin: '0 0 8px 0', color: 'var(--text)', fontSize: '1.25rem', fontWeight: 600 }}>
                {title}
            </h3>
            <p style={{ margin: '0 0 24px 0', maxWidth: 400, lineHeight: 1.5 }}>
                {description}
            </p>

            {actionText && onAction && (
                <button
                    onClick={onAction}
                    className="btn btn-primary"
                    style={{ animation: 'slide-up 0.5s ease-out' }}
                >
                    {actionText}
                </button>
            )}
        </div>
    );
}
