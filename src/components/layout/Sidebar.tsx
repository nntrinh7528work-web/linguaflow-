'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Home,
    Timer,
    BookOpen,
    Calendar,
    RefreshCw,
    Video,
    Settings,
    ChevronLeft,
    ChevronRight,
    Brain,
    Library,
} from 'lucide-react';

interface NavItem {
    label: string;
    href: string;
    icon: React.ReactNode;
}

const navItems: NavItem[] = [
    { label: 'Trang chủ', href: '/', icon: <Home size={20} /> },
    { label: 'Pomodoro', href: '/timer', icon: <Timer size={20} /> },
    { label: 'Sách', href: '/books', icon: <Library size={20} /> },
    { label: 'Ghi chú', href: '/notes', icon: <BookOpen size={20} /> },
    { label: 'Lịch học', href: '/schedule', icon: <Calendar size={20} /> },
    { label: 'Ôn tập AI', href: '/review', icon: <RefreshCw size={20} /> },
    { label: 'Video', href: '/video', icon: <Video size={20} /> },
];

const bottomItems: NavItem[] = [
    { label: 'Cài đặt', href: '/settings', icon: <Settings size={20} /> },
];

/**
 * Fixed left sidebar with collapsible toggle.
 * 64px when collapsed, 220px when expanded.
 * Linear.app-inspired design.
 */
export function Sidebar() {
    const [collapsed, setCollapsed] = useState(false);
    const pathname = usePathname();

    return (
        <>
            {/* Sidebar */}
            <aside
                className="sidebar"
                style={{ width: collapsed ? 64 : 220 }}
            >
                {/* Logo */}
                <div className="sidebar-header">
                    <Link href="/" className="sidebar-logo">
                        <Brain size={24} className="sidebar-logo-icon" />
                        <AnimatePresence>
                            {!collapsed && (
                                <motion.span
                                    initial={{ opacity: 0, width: 0 }}
                                    animate={{ opacity: 1, width: 'auto' }}
                                    exit={{ opacity: 0, width: 0 }}
                                    transition={{ duration: 0.15 }}
                                    className="sidebar-logo-text"
                                >
                                    LinguaFlow
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </Link>

                    <button
                        onClick={() => setCollapsed(!collapsed)}
                        className="sidebar-toggle"
                        aria-label={collapsed ? 'Mở rộng sidebar' : 'Thu gọn sidebar'}
                    >
                        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
                    </button>
                </div>

                {/* Navigation */}
                <nav className="sidebar-nav">
                    <div className="sidebar-nav-main">
                        {navItems.map((item) => {
                            const isActive = pathname === item.href ||
                                (item.href !== '/' && pathname.startsWith(item.href));

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}
                                    title={collapsed ? item.label : undefined}
                                >
                                    <span className="sidebar-link-icon">{item.icon}</span>
                                    <AnimatePresence>
                                        {!collapsed && (
                                            <motion.span
                                                initial={{ opacity: 0, width: 0 }}
                                                animate={{ opacity: 1, width: 'auto' }}
                                                exit={{ opacity: 0, width: 0 }}
                                                transition={{ duration: 0.15 }}
                                                className="sidebar-link-label"
                                            >
                                                {item.label}
                                            </motion.span>
                                        )}
                                    </AnimatePresence>
                                </Link>
                            );
                        })}
                    </div>

                    {/* Bottom nav items */}
                    <div className="sidebar-nav-bottom">
                        {bottomItems.map((item) => {
                            const isActive = pathname === item.href;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}
                                    title={collapsed ? item.label : undefined}
                                >
                                    <span className="sidebar-link-icon">{item.icon}</span>
                                    <AnimatePresence>
                                        {!collapsed && (
                                            <motion.span
                                                initial={{ opacity: 0, width: 0 }}
                                                animate={{ opacity: 1, width: 'auto' }}
                                                exit={{ opacity: 0, width: 0 }}
                                                transition={{ duration: 0.15 }}
                                                className="sidebar-link-label"
                                            >
                                                {item.label}
                                            </motion.span>
                                        )}
                                    </AnimatePresence>
                                </Link>
                            );
                        })}
                    </div>
                </nav>
            </aside>

            {/* Mobile overlay */}
            <div className="sidebar-mobile-spacer" style={{ width: collapsed ? 64 : 220 }} />
        </>
    );
}
