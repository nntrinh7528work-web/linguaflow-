'use client';

import { JPVocabularyModal } from './JPVocabularyModal';
import { JPKanjiModal } from './JPKanjiModal';
import { JPGrammarModal } from './JPGrammarModal';
import { JPConversationModal } from './JPConversationModal';
import { ENVocabularyModal } from './ENVocabularyModal';
import { ENGrammarModal } from './ENGrammarModal';

export type NoteType =
    | 'jp_vocabulary'
    | 'jp_kanji'
    | 'jp_grammar'
    | 'jp_conversation'
    | 'en_vocabulary'
    | 'en_grammar';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    type: NoteType;
    onSave: (data: any) => void;
    initialData?: any;
}

export function AddEntryModal({ isOpen, onClose, type, onSave, initialData }: Props) {
    if (!isOpen) return null;

    const commonProps = {
        isOpen,
        onClose,
        onSave,
        initialData
    };

    switch (type) {
        case 'jp_vocabulary':
            return <JPVocabularyModal {...commonProps} />;
        case 'jp_kanji':
            return <JPKanjiModal {...commonProps} />;
        case 'jp_grammar':
            return <JPGrammarModal {...commonProps} />;
        case 'jp_conversation':
            return <JPConversationModal {...commonProps} />;
        case 'en_vocabulary':
            return <ENVocabularyModal {...commonProps} />;
        case 'en_grammar':
            return <ENGrammarModal {...commonProps} />;
        default:
            return null;
    }
}
