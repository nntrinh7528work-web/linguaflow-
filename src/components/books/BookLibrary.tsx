'use client';

import { useState, useEffect } from 'react';
import { Search, Plus, BookOpen, Loader2 } from 'lucide-react';
import { Book, BookStatus, STATUS_LABELS } from '@/types/books';
import { BookCard } from './BookCard';
import { AddBookModal } from './AddBookModal';
import { createClient } from '@/lib/supabase';

const STATUS_TABS: { key: BookStatus | 'all'; label: string }[] = [
    { key: 'reading', label: 'Đang đọc' },
    { key: 'completed', label: 'Đã đọc xong' },
    { key: 'paused', label: 'Tạm dừng' },
    { key: 'plan_to_read', label: 'Dự định đọc' },
];

export function BookLibrary() {
    const [books, setBooks] = useState<Book[]>([]);
    const [lastReadDates, setLastReadDates] = useState<Record<string, string>>({});
    const [activeTab, setActiveTab] = useState<BookStatus | 'all'>('reading');
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const supabase = createClient();

    useEffect(() => {
        loadBooks();
    }, []);

    async function loadBooks() {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { setLoading(false); return; }

        const { data: booksData } = await supabase
            .from('books')
            .select('*')
            .eq('user_id', user.id)
            .order('updated_at', { ascending: false });

        if (booksData) {
            setBooks(booksData as Book[]);

            // Load last read dates from chapter_notes
            const bookIds = booksData.map(b => b.id);
            if (bookIds.length > 0) {
                const { data: notesData } = await supabase
                    .from('chapter_notes')
                    .select('book_id, study_date')
                    .in('book_id', bookIds)
                    .order('study_date', { ascending: false });

                if (notesData) {
                    const latestDates: Record<string, string> = {};
                    notesData.forEach(n => {
                        if (!latestDates[n.book_id]) {
                            latestDates[n.book_id] = n.study_date;
                        }
                    });
                    setLastReadDates(latestDates);
                }
            }
        }
        setLoading(false);
    }

    async function handleAddBook(bookData: Partial<Book>, coverFile?: File) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Chưa đăng nhập');

        let cover_url: string | undefined;

        // Upload cover if provided
        if (coverFile) {
            // Compress / cap at 500KB via canvas approach is complex; upload as-is
            const fileExt = coverFile.name.split('.').pop();
            const filePath = `${user.id}/${Date.now()}.${fileExt}`;

            const { error: uploadError } = await supabase.storage
                .from('book-covers')
                .upload(filePath, coverFile, { upsert: true });

            if (!uploadError) {
                const { data: urlData } = supabase.storage
                    .from('book-covers')
                    .getPublicUrl(filePath);
                cover_url = urlData.publicUrl;
            }
        }

        const { data, error } = await supabase
            .from('books')
            .insert({ ...bookData, user_id: user.id, cover_url })
            .select()
            .single();

        if (error) throw new Error(error.message);

        setBooks(prev => [data as Book, ...prev]);
    }

    const filteredBooks = books.filter(book => {
        const matchStatus = activeTab === 'all' || book.status === activeTab;
        const matchSearch = !search || (
            book.title.toLowerCase().includes(search.toLowerCase()) ||
            book.author?.toLowerCase().includes(search.toLowerCase())
        );
        return matchStatus && matchSearch;
    });

    const countByStatus = (status: BookStatus) =>
        books.filter(b => b.status === status).length;

    return (
        <div className="book-library">
            {/* Page header */}
            <div className="book-library-header">
                <div>
                    <h1 className="book-library-title">📚 Sách của tôi</h1>
                    <p className="book-library-subtitle">
                        {books.length} cuốn sách · {countByStatus('reading')} đang đọc
                    </p>
                </div>
                <div className="book-library-actions">
                    <div className="book-search-wrapper">
                        <Search size={15} className="book-search-icon" />
                        <input
                            className="book-search-input"
                            placeholder="Tìm kiếm sách..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                    <button
                        className="btn btn-primary"
                        onClick={() => setShowAddModal(true)}
                    >
                        <Plus size={16} />
                        Thêm sách
                    </button>
                </div>
            </div>

            {/* Status tabs */}
            <div className="book-status-tabs">
                {STATUS_TABS.map(tab => (
                    <button
                        key={tab.key}
                        className={`book-status-tab ${activeTab === tab.key ? 'book-status-tab-active' : ''}`}
                        onClick={() => setActiveTab(tab.key)}
                    >
                        {tab.label}
                        {tab.key !== 'all' && (
                            <span className="book-status-tab-count">
                                {countByStatus(tab.key as BookStatus)}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* Book list */}
            {loading ? (
                <div className="book-loading">
                    <Loader2 size={24} className="spin" />
                    <span>Đang tải sách...</span>
                </div>
            ) : filteredBooks.length === 0 ? (
                <div className="book-empty">
                    <div className="book-empty-icon">📚</div>
                    <h3 className="book-empty-title">
                        {search ? 'Không tìm thấy sách nào' : 'Chưa có sách nào'}
                    </h3>
                    <p className="book-empty-desc">
                        {search
                            ? 'Thử tìm với từ khóa khác'
                            : activeTab === 'reading'
                                ? 'Bắt đầu theo dõi cuốn sách đầu tiên của bạn!'
                                : `Chưa có sách nào trong mục "${STATUS_LABELS[activeTab as BookStatus]}"`}
                    </p>
                    {!search && (
                        <button
                            className="btn btn-primary"
                            onClick={() => setShowAddModal(true)}
                            style={{ marginTop: 16 }}
                        >
                            <Plus size={16} />
                            Thêm sách đầu tiên
                        </button>
                    )}
                </div>
            ) : (
                <div className="book-list">
                    {filteredBooks.map(book => (
                        <BookCard
                            key={book.id}
                            book={book}
                            lastReadDate={lastReadDates[book.id]}
                        />
                    ))}
                </div>
            )}

            {/* Add book modal */}
            {showAddModal && (
                <AddBookModal
                    onClose={() => setShowAddModal(false)}
                    onAdd={handleAddBook}
                />
            )}
        </div>
    );
}
