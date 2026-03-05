'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { MobileNav } from '@/components/layout/MobileNav';
import { ThemeProvider } from '@/components/providers/ThemeProvider';

/**
 * Dashboard layout wrapper.
 * - Desktop: Fixed sidebar + header + scrollable main content
 * - Mobile: Hidden sidebar + bottom tab bar
 */
export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <ThemeProvider>
            <div className="dashboard-layout">
                {/* Desktop sidebar */}
                <Sidebar />

                {/* Main content area */}
                <div className="dashboard-main">
                    <Header />
                    <main className="dashboard-content">
                        {children}
                    </main>
                </div>

                {/* Mobile bottom nav */}
                <MobileNav />
            </div>
        </ThemeProvider>
    );
}
