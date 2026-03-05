'use client';

import { useState, useEffect } from 'react';
import { Image as ImageIcon, Plus, List as ListIcon, Trash2, X } from 'lucide-react';
import { SearchBar } from './shared/SearchBar';
import { ImageScannerModal } from './ImageScanner/ImageScannerModal';
import { AddListModal } from './shared/AddListModal';
import { NoteList } from './ImageScanner/types';
import { AddEntryModal, NoteType } from './modals/AddEntryModal';
import { MoveItemModal } from './modals/MoveItemModal';
import { EmptyState } from './shared/EmptyState';
import { LevelConfirmToast } from './shared/LevelConfirmToast';
import { LevelPicker } from './levels/LevelPicker';
import { JLPTLevel, CEFRLevel } from './ImageScanner/types';
import { DailyTab } from './daily/DailyTab';
import { LevelsTab } from './levels/LevelsTab';

// JP Tabs
import { JPVocabularyTab } from './jp/tabs/JPVocabularyTab';
import { JPKanjiTab } from './jp/tabs/JPKanjiTab';
import { JPGrammarTab } from './jp/tabs/JPGrammarTab';
import { JPConversationTab } from './jp/tabs/JPConversationTab';
import { JPOverviewTab } from './jp/tabs/JPOverviewTab';

// EN Tabs
import { ENVocabularyTab } from './en/tabs/ENVocabularyTab';
import { ENGrammarTab } from './en/tabs/ENGrammarTab';

// Cards for Custom Lists
import { JPVocabCard } from './jp/cards/JPVocabularyCard';
import { JPKanjiCard } from './jp/cards/JPKanjiCard';
import { JPGrammarCard } from './jp/cards/JPGrammarCard';
import { JPConversationCard } from './jp/cards/JPConversationCard';
import { ENVocabCard } from './en/cards/ENVocabularyCard';
import { ENGrammarCard } from './en/cards/ENGrammarCard';

type LanguageTab = 'japanese' | 'english';

export function NotesScreen() {
    const [activeLang, setActiveLang] = useState<LanguageTab>('japanese');
    const [activeTab, setActiveTab] = useState<string>('overview');
    const [searchQuery, setSearchQuery] = useState('');
    const [showScanner, setShowScanner] = useState(false);
    const [showAddList, setShowAddList] = useState(false);
    const [customLists, setCustomLists] = useState<NoteList[]>([]);

    // Manual Entry & Edit State
    const [entryModal, setEntryModal] = useState<{ open: boolean; type: NoteType; initialData?: any }>({
        open: false,
        type: 'jp_vocabulary'
    });

    // Move State
    const [moveModal, setMoveModal] = useState<{ open: boolean; item?: any }>({
        open: false
    });

    // Classification Toast & Picker State
    const [classificationToast, setClassificationToast] = useState<{
        visible: boolean;
        item?: any;
        suggestedLevel: JLPTLevel | CEFRLevel;
        reason: string;
        language: 'japanese' | 'english';
        isEditing?: boolean;
    }>({
        visible: false,
        suggestedLevel: 'none',
        reason: '',
        language: 'japanese'
    });

    useEffect(() => {
        const loadLists = () => {
            const stored = localStorage.getItem('notes_custom_lists');
            if (stored) setCustomLists(JSON.parse(stored));
        };
        loadLists();
        window.addEventListener('storage_updated', loadLists);
        return () => window.removeEventListener('storage_updated', loadLists);
    }, []);

    const handleCreateList = (newList: NoteList) => {
        const updated = [...customLists, newList];
        setCustomLists(updated);
        localStorage.setItem('notes_custom_lists', JSON.stringify(updated));
        setActiveTab(newList.id);
    };

    const deleteList = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!confirm('Bạn có chắc muốn xóa danh sách này?')) return;
        const updated = customLists.filter(l => l.id !== id);
        setCustomLists(updated);
        localStorage.setItem('notes_custom_lists', JSON.stringify(updated));
        if (activeTab === id) setActiveTab('overview');
    };

    const refreshData = () => {
        window.dispatchEvent(new Event('storage_updated'));
    };

    // --- CRUD Logic ---
    const handleSaveEntry = (data: any) => {
        const category = data.assigned_category;
        const key = `notes_${category}`;
        const stored = localStorage.getItem(key);
        const items = stored ? JSON.parse(stored) : [];

        if (entryModal.initialData?.id) {
            // Update
            const updated = items.map((it: any) => it.id === entryModal.initialData.id ? { ...data, id: it.id, updated_at: new Date().toISOString() } : it);
            localStorage.setItem(key, JSON.stringify(updated));
        } else {
            // New
            const newItem = {
                ...data,
                id: crypto.randomUUID(),
                created_at: new Date().toISOString(),
                list_id: (activeTab !== 'overview' && activeTab !== 'vocabulary' && activeTab !== 'kanji' && activeTab !== 'grammar' && activeTab !== 'conversation') ? activeTab : undefined
            };
            items.unshift(newItem);
            localStorage.setItem(key, JSON.stringify(items));

            // TRIGGER AI CLASSIFICATION
            classifyNewItem(newItem, category);
        }

        refreshData();
    };

    const classifyNewItem = async (item: any, category: string) => {
        try {
            const lang = category.startsWith('jp') ? 'japanese' : 'english';
            const content = item.word || item.kanji || item.pattern || item.title;
            const type = category.split('_')[1];

            const res = await fetch('/api/ai/classify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content, type, language: lang, context: item })
            });
            const result = await res.json();

            if (result.level) {
                setClassificationToast({
                    visible: true,
                    item,
                    suggestedLevel: result.level,
                    reason: result.reason,
                    language: lang,
                    isEditing: false
                });
            }
        } catch (e) {
            console.error('Classification failed', e);
        }
    };

    const handleConfirmLevel = (level: JLPTLevel | CEFRLevel) => {
        const { item } = classificationToast;
        if (!item) return;

        const category = item.assigned_category;
        const key = `notes_${category}`;
        const stored = localStorage.getItem(key);
        if (!stored) return;

        const items = JSON.parse(stored);
        const updated = items.map((it: any) => {
            if (it.id === item.id) {
                const isJP = category.startsWith('jp');
                return {
                    ...it,
                    [isJP ? 'jlpt_level' : 'cefr_level']: level,
                    [isJP ? 'jlpt_confirmed' : 'cefr_confirmed']: true
                };
            }
            return it;
        });

        localStorage.setItem(key, JSON.stringify(updated));
        refreshData();
        setClassificationToast(prev => ({ ...prev, visible: false }));
    };

    const deleteEntry = (item: any) => {
        if (!confirm('Bạn có chắc muốn xóa ghi chú này?')) return;
        const key = `notes_${item.assigned_category}`;
        const items = JSON.parse(localStorage.getItem(key) || '[]');
        const updated = items.filter((it: any) => it.id !== item.id);
        localStorage.setItem(key, JSON.stringify(updated));
        refreshData();
    };

    const copyEntry = (item: any) => {
        const key = `notes_${item.assigned_category}`;
        const items = JSON.parse(localStorage.getItem(key) || '[]');
        const newItem = {
            ...item,
            id: crypto.randomUUID(),
            created_at: new Date().toISOString(),
            word: item.word ? `${item.word} (Copy)` : item.word,
            pattern: item.pattern ? `${item.pattern} (Copy)` : item.pattern,
            title: item.title ? `${item.title} (Copy)` : item.title,
            kanji: item.kanji ? `${item.kanji}` : item.kanji
        };
        items.unshift(newItem);
        localStorage.setItem(key, JSON.stringify(items));
        alert('Đã sao chép ghi chú!');
        refreshData();
    };

    const moveEntry = (target: { language: string, category: string, listId?: string }) => {
        if (!moveModal.item) return;
        const oldCat = moveModal.item.assigned_category;
        const newCat = target.category;
        const item = moveModal.item;

        // Remove from old
        const oldItems = JSON.parse(localStorage.getItem(`notes_${oldCat}`) || '[]');
        const filteredOld = oldItems.filter((it: any) => it.id !== item.id);
        localStorage.setItem(`notes_${oldCat}`, JSON.stringify(filteredOld));

        // Field Mapping if categories differ
        let newItem = { ...item, assigned_category: newCat, list_id: target.listId };

        if (oldCat !== newCat) {
            // Basic JP Vocab <-> Grammar mapping as example
            if (oldCat === 'jp_vocabulary' && newCat === 'jp_grammar') {
                newItem.pattern = item.word;
                newItem.explanation_vi = item.meaning_vi;
                delete newItem.word;
                delete newItem.meaning_vi;
            } else if (oldCat === 'jp_grammar' && newCat === 'jp_vocabulary') {
                newItem.word = item.pattern;
                newItem.meaning_vi = item.explanation_vi;
                delete newItem.pattern;
                delete newItem.explanation_vi;
            }
        }

        // Add to new
        const newItems = JSON.parse(localStorage.getItem(`notes_${newCat}`) || '[]');
        newItems.unshift(newItem);
        localStorage.setItem(`notes_${newCat}`, JSON.stringify(newItems));

        refreshData();
    };

    const openEdit = (item: any) => {
        setEntryModal({
            open: true,
            type: item.assigned_category as NoteType,
            initialData: item
        });
    };

    const openMove = (item: any) => {
        setMoveModal({ open: true, item });
    };

    const handleQuickAdd = (specificType?: string) => {
        let type: NoteType = 'jp_vocabulary';

        if (specificType && typeof specificType === 'string') {
            type = specificType as NoteType;
        } else {
            if (activeLang === 'japanese') {
                if (activeTab === 'kanji') type = 'jp_kanji';
                else if (activeTab === 'grammar') type = 'jp_grammar';
                else if (activeTab === 'conversation') type = 'jp_conversation';
            } else {
                if (activeTab === 'grammar') type = 'en_grammar';
                else type = 'en_vocabulary';
            }
        }

        setEntryModal({ open: true, type });
    };

    const currentLists = customLists.filter(l => l.language === activeLang);

    return (
        <div className="notes-screen" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            {/* Header Section */}
            <div
                className="notes-header"
                style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    paddingBottom: 20, borderBottom: '1px solid var(--border-primary)', marginBottom: 20
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 600, margin: 0 }}>📚 Ghi chú</h1>
                    <div style={{ width: 300, marginLeft: 16 }}>
                        <SearchBar
                            value={searchQuery}
                            onChange={setSearchQuery}
                            placeholder={`Tìm trong ${activeLang === 'japanese' ? 'Tiếng Nhật' : 'Tiếng Anh'}...`}
                        />
                    </div>
                </div>

                <div style={{ display: 'flex', gap: 12 }}>
                    <button
                        onClick={() => setShowAddList(true)}
                        style={{
                            padding: '10px 16px', fontWeight: 600, fontSize: 13,
                            display: 'flex', alignItems: 'center', gap: 6, borderRadius: 10, cursor: 'pointer',
                            border: '1px solid var(--border-primary)',
                            background: activeLang === 'japanese' ? 'rgba(99, 102, 241, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                            color: activeLang === 'japanese' ? '#6366F1' : '#10B981'
                        }}
                    >
                        <Plus size={16} /> Danh sách {activeLang === 'japanese' ? '[JP]' : '[ENG]'}
                    </button>

                    <button
                        onClick={() => setShowScanner(true)}
                        className="btn-scan-main"
                        style={{
                            padding: '10px 20px', fontWeight: 700, fontSize: 14,
                            display: 'flex', alignItems: 'center', gap: 8, borderRadius: 10, cursor: 'pointer',
                            border: 'none', background: 'linear-gradient(135deg, #6366F1, #10B981)', color: 'white'
                        }}
                    >
                        <ImageIcon size={18} /> AI Image Scan
                    </button>
                </div>
            </div>

            {/* Language Tabs Selector */}
            <div style={{ display: 'flex', marginBottom: 24, padding: 4, background: 'var(--bg-tertiary)', borderRadius: 12, width: 'fit-content' }}>
                <button
                    onClick={() => { setActiveLang('japanese'); setActiveTab('overview'); setSearchQuery(''); }}
                    style={{
                        padding: '8px 24px', borderRadius: 8, border: 'none', fontSize: 14, fontWeight: 700, cursor: 'pointer',
                        transition: 'all 0.2s', background: activeLang === 'japanese' ? '#6366F1' : 'transparent',
                        color: activeLang === 'japanese' ? 'white' : 'var(--text-secondary)'
                    }}
                >
                    [JP] Japanese
                </button>
                <button
                    onClick={() => { setActiveLang('english'); setActiveTab('vocabulary'); setSearchQuery(''); }}
                    style={{
                        padding: '8px 24px', borderRadius: 8, border: 'none', fontSize: 14, fontWeight: 700, cursor: 'pointer',
                        transition: 'all 0.2s', background: activeLang === 'english' ? '#10B981' : 'transparent',
                        color: activeLang === 'english' ? 'white' : 'var(--text-secondary)'
                    }}
                >
                    [ENG] English
                </button>
            </div>

            {/* Categories & Lists Navigation */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 24 }}>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', paddingBottom: 16, borderBottom: '1px solid var(--border-primary)' }}>
                    {activeLang === 'japanese' ? (
                        <>
                            <SectionTab active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} icon="⚡" label="Tổng quan" />
                            <SectionTab active={activeTab === 'vocabulary'} onClick={() => setActiveTab('vocabulary')} icon="📖" label="Từ vựng" />
                            <SectionTab active={activeTab === 'kanji'} onClick={() => setActiveTab('kanji')} icon="🉐" label="Hán tự" />
                            <SectionTab active={activeTab === 'grammar'} onClick={() => setActiveTab('grammar')} icon="🏗️" label="Ngữ pháp" />
                            <SectionTab active={activeTab === 'conversation'} onClick={() => setActiveTab('conversation')} icon="💬" label="Hội thoại" />
                        </>
                    ) : (
                        <>
                            <SectionTab active={activeTab === 'vocabulary'} onClick={() => setActiveTab('vocabulary')} icon="📘" label="Vocabulary" />
                            <SectionTab active={activeTab === 'grammar'} onClick={() => setActiveTab('grammar')} icon="📐" label="Grammar" />
                        </>
                    )}

                    <div style={{ width: 1, background: '#2E2E2E', margin: '0 8px' }} />
                    <SectionTab active={activeTab === 'daily'} onClick={() => setActiveTab('daily')} icon="📅" label="Theo ngày" color="#8B5CF6" />
                    <SectionTab active={activeTab === 'levels'} onClick={() => setActiveTab('levels')} icon="📊" label="Cấp độ" color="#EC4899" />

                    <button
                        onClick={() => setShowAddList(true)}
                        style={{
                            padding: '10px 16px', borderRadius: 12, border: '2px dashed var(--border-primary)',
                            background: 'transparent', color: 'var(--text-tertiary)', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.2s',
                            fontSize: 14, fontWeight: 600
                        }}
                        onMouseOver={(e) => { (e.currentTarget.style.borderColor = activeLang === 'japanese' ? '#6366F1' : '#10B981'); (e.currentTarget.style.color = activeLang === 'japanese' ? '#6366F1' : '#10B981'); }}
                        onMouseOut={(e) => { (e.currentTarget.style.borderColor = 'var(--border-primary)'); (e.currentTarget.style.color = 'var(--text-tertiary)'); }}
                    >
                        <Plus size={18} /> Tạo danh sách mới
                    </button>
                </div>

                {currentLists.length > 0 && (
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginRight: 8 }}>Sổ tay riêng:</span>
                        {currentLists.map(list => (
                            <div key={list.id} style={{ position: 'relative' }}>
                                <SectionTab
                                    active={activeTab === list.id}
                                    onClick={() => setActiveTab(list.id)}
                                    icon={list.emoji || '📁'}
                                    label={list.name}
                                    color={list.color}
                                />
                                {activeTab === list.id && (
                                    <button
                                        onClick={(e) => deleteList(list.id, e)}
                                        style={{ position: 'absolute', top: -6, right: -4, background: '#EF4444', color: 'white', border: 'none', borderRadius: '50%', width: 16, height: 16, fontSize: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                                    >
                                        <X size={10} />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Main Content Area */}
            <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 40 }}>
                {activeLang === 'japanese' && (
                    <>
                        {activeTab === 'overview' && (
                            <JPOverviewTab
                                searchQuery={searchQuery}
                                onEdit={openEdit}
                                onDelete={deleteEntry}
                                onCopy={copyEntry}
                                onMove={openMove}
                                onAdd={handleQuickAdd}
                            />
                        )}
                        {activeTab === 'vocabulary' && (
                            <JPVocabularyTab
                                searchQuery={searchQuery}
                                onEdit={openEdit}
                                onDelete={deleteEntry}
                                onCopy={copyEntry}
                                onMove={openMove}
                                onAdd={() => setEntryModal({ open: true, type: 'jp_vocabulary' })}
                            />
                        )}
                        {activeTab === 'kanji' && (
                            <JPKanjiTab
                                searchQuery={searchQuery}
                                onEdit={openEdit}
                                onDelete={deleteEntry}
                                onCopy={copyEntry}
                                onMove={openMove}
                                onAdd={() => setEntryModal({ open: true, type: 'jp_kanji' })}
                            />
                        )}
                        {activeTab === 'grammar' && (
                            <JPGrammarTab
                                searchQuery={searchQuery}
                                onEdit={openEdit}
                                onDelete={deleteEntry}
                                onCopy={copyEntry}
                                onMove={openMove}
                                onAdd={() => setEntryModal({ open: true, type: 'jp_grammar' })}
                            />
                        )}
                        {activeTab === 'conversation' && (
                            <JPConversationTab
                                searchQuery={searchQuery}
                                onEdit={openEdit}
                                onDelete={deleteEntry}
                                onCopy={copyEntry}
                                onMove={openMove}
                                onAdd={() => setEntryModal({ open: true, type: 'jp_conversation' })}
                            />
                        )}
                    </>
                )}

                {activeLang === 'english' && (
                    <>
                        {activeTab === 'vocabulary' && (
                            <ENVocabularyTab
                                searchQuery={searchQuery}
                                onEdit={openEdit}
                                onDelete={deleteEntry}
                                onCopy={copyEntry}
                                onMove={openMove}
                                onAdd={() => setEntryModal({ open: true, type: 'en_vocabulary' })}
                            />
                        )}
                        {activeTab === 'grammar' && (
                            <ENGrammarTab
                                searchQuery={searchQuery}
                                onEdit={openEdit}
                                onDelete={deleteEntry}
                                onCopy={copyEntry}
                                onMove={openMove}
                                onAdd={() => setEntryModal({ open: true, type: 'en_grammar' })}
                            />
                        )}
                    </>
                )}

                {activeTab === 'daily' && (
                    <DailyTab
                        searchQuery={searchQuery}
                        onItemClick={(item) => openEdit(item)}
                    />
                )}

                {activeTab === 'levels' && (
                    <LevelsTab
                        onItemClick={(item) => openEdit(item)}
                    />
                )}

                {customLists.some(l => l.id === activeTab) && (
                    <CustomListContent
                        listId={activeTab}
                        listName={customLists.find(l => l.id === activeTab)?.name || ''}
                        searchQuery={searchQuery}
                        onEdit={openEdit}
                        onDelete={deleteEntry}
                        onCopy={copyEntry}
                        onMove={openMove}
                        onAdd={() => handleQuickAdd()}
                    />
                )}
            </div>

            <ImageScannerModal isOpen={showScanner} onClose={() => setShowScanner(false)} onItemsSaved={refreshData} />
            <AddListModal isOpen={showAddList} onClose={() => setShowAddList(false)} language={activeLang} onCreated={handleCreateList} />

            <AddEntryModal
                isOpen={entryModal.open}
                onClose={() => setEntryModal({ ...entryModal, open: false, initialData: undefined })}
                type={entryModal.type}
                onSave={handleSaveEntry}
                initialData={entryModal.initialData}
            />

            <MoveItemModal
                isOpen={moveModal.open}
                onClose={() => setMoveModal({ open: false })}
                onMove={moveEntry}
                currentItem={moveModal.item}
                customLists={customLists}
            />

            {/* Floating Action Button for Quick Add */}
            <button
                onClick={() => handleQuickAdd()}
                style={{
                    position: 'fixed', bottom: 32, right: 32,
                    width: 60, height: 60, borderRadius: '50%',
                    background: 'linear-gradient(135deg, #6366F1, #10B981)',
                    color: 'white', border: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 8px 32px rgba(99, 102, 241, 0.4)',
                    transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                    zIndex: 100
                }}
                onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.1) rotate(90deg)'}
                onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1) rotate(0deg)'}
                title="Thêm ghi chú mới (Nhập tay)"
            >
                <Plus size={32} strokeWidth={3} />
            </button>

            {/* Level Classification AI Toast */}
            {classificationToast.visible && (
                classificationToast.isEditing ? (
                    <div style={{
                        position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
                        width: '90%', maxWidth: 450, zIndex: 1200,
                        backgroundColor: '#1A1A1A', padding: 20, borderRadius: 16, border: '1px solid #333',
                        boxShadow: '0 12px 40px rgba(0,0,0,0.8)'
                    }}>
                        <LevelPicker
                            mode={classificationToast.language === 'japanese' ? 'jlpt' : 'cefr'}
                            currentLevel={classificationToast.suggestedLevel}
                            onSelect={handleConfirmLevel}
                            aiReason={classificationToast.reason}
                        />
                        <button
                            onClick={() => setClassificationToast(p => ({ ...p, visible: false }))}
                            style={{ width: '100%', marginTop: 12, padding: '10px', background: 'transparent', border: 'none', color: '#666', cursor: 'pointer', fontSize: 13 }}
                        >
                            Hủy
                        </button>
                    </div>
                ) : (
                    <LevelConfirmToast
                        isVisible={classificationToast.visible}
                        onClose={() => setClassificationToast(p => ({ ...p, visible: false }))}
                        onConfirm={handleConfirmLevel}
                        onEdit={() => setClassificationToast(p => ({ ...p, isEditing: true }))}
                        itemText={classificationToast.item?.word || classificationToast.item?.kanji || classificationToast.item?.pattern || classificationToast.item?.title || ''}
                        suggestedLevel={classificationToast.suggestedLevel}
                        reason={classificationToast.reason}
                        language={classificationToast.language}
                    />
                )
            )}
        </div>
    );
}

function CustomListContent({ listId, listName, searchQuery, onEdit, onDelete, onCopy, onMove, onAdd }: any) {
    const [items, setItems] = useState<any[]>([]);

    useEffect(() => {
        const load = () => {
            const categories = ['jp_vocabulary', 'jp_kanji', 'jp_grammar', 'jp_conversation', 'en_vocabulary', 'en_grammar'];
            let allItems: any[] = [];
            categories.forEach(cat => {
                const stored = localStorage.getItem(`notes_${cat}`);
                if (stored) {
                    const parsed = JSON.parse(stored);
                    allItems = [...allItems, ...parsed.filter((item: any) => item.list_id === listId)];
                }
            });
            setItems(allItems);
        };
        load();
        window.addEventListener('storage_updated', load);
        return () => window.removeEventListener('storage_updated', load);
    }, [listId]);

    const filtered = items.filter(item =>
        (item.word || item.kanji || item.pattern || item.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.meaning_vi || item.explanation_vi || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    const commonProps = (item: any) => ({
        onEdit: () => onEdit(item),
        onDelete: () => onDelete(item),
        onCopy: () => onCopy(item),
        onMove: () => onMove(item)
    });

    if (items.length === 0) {
        return (
            <EmptyState
                title={listName}
                description="Danh sách này chưa có dữ liệu. Hãy thêm ghi chú mới bằng cách nhấn vào nút bên dưới!"
                actionText="Thêm ghi chú ngay"
                onAction={onAdd}
            />
        );
    }

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: 16 }}>
            {filtered.map((item, idx) => {
                if (item.assigned_category === 'jp_vocabulary') return <JPVocabCard key={idx} data={item} {...commonProps(item)} />;
                if (item.assigned_category === 'jp_kanji') return <JPKanjiCard key={idx} data={item} {...commonProps(item)} />;
                if (item.assigned_category === 'jp_grammar') return <JPGrammarCard key={idx} data={item} {...commonProps(item)} />;
                if (item.assigned_category === 'jp_conversation') return <JPConversationCard key={idx} data={item} {...commonProps(item)} />;
                if (item.assigned_category === 'en_vocabulary') return <ENVocabCard key={idx} data={item} {...commonProps(item)} />;
                if (item.assigned_category === 'en_grammar') return <ENGrammarCard key={idx} data={item} {...commonProps(item)} />;
                return null;
            })}
        </div>
    );
}

function SectionTab({ active, onClick, icon, label, color }: { active: boolean; onClick: () => void; icon: string; label: string; color?: string }) {
    return (
        <button
            onClick={onClick}
            style={{
                padding: '10px 20px',
                borderRadius: 12,
                border: active ? `1.5px solid ${color || 'var(--text-primary)'}` : '1.5px solid var(--border-primary)',
                background: active ? (color ? `${color}10` : 'var(--bg-secondary)') : 'transparent',
                color: active ? (color || 'var(--text-primary)') : 'var(--text-secondary)',
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                boxShadow: active ? '0 4px 12px rgba(0,0,0,0.05)' : 'none'
            }}
        >
            <span style={{ fontSize: 18 }}>{icon}</span> {label}
        </button>
    );
}
