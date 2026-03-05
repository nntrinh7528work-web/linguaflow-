'use client';


import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    Home,
    Timer,
    BookOpen,
    Calendar,
    Library,
} from 'lucide-react';

const tabs = [
    { label: 'Trang chủ', href: '/', icon: <Home size={20} /> },
    { label: 'Pomodoro', href: '/timer', icon: <Timer size={20} /> },
    { label: 'Sách', href: '/books', icon: <Library size={20} /> },
    { label: 'Ghi chú', href: '/notes', icon: <BookOpen size={20} /> },
    { label: 'Lịch học', href: '/schedule', icon: <Calendar size={20} /> },
];

/**
 * Mobile bottom tab bar — shown only on small screens.
 */
export function MobileNav() {
    const pathname = usePathname();

    return (
        <nav className="mobile-nav">
            {tabs.map((tab) => {
                const isActive = pathname === tab.href ||
                    (tab.href !== '/' && pathname.startsWith(tab.href));

                return (
                    <Link
                        key={tab.href}
                        href={tab.href}
                        className={`mobile-nav-tab ${isActive ? 'mobile-nav-tab-active' : ''}`}
                    >
                        <span className="mobile-nav-icon">{tab.icon}</span>
                        <span className="mobile-nav-label">{tab.label}</span>
                    </Link>
                );
            })}
        </nav>
    );
}
